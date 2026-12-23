import { NextResponse } from "next/server";
import {
  SurprisePayloadError,
  encryptSurprisePayload,
  isEncryptionConfigured,
  verifyUploadProof,
} from "@/lib/encryption";
import {
  createSurpriseRequestSchema,
  isPublicIdInSurpriseFolder,
} from "@/lib/payload-validation";

function resolveBaseUrl(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, "");
  }
  const url = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`.replace(/\/+$/, "");
  }
  return url.origin.replace(/\/+$/, "");
}

export async function POST(request: Request) {
  try {
    if (!isEncryptionConfigured()) {
      console.error("[encrypt] SURPRISE_ENCRYPTION_KEY is not configured.");
      return NextResponse.json(
        {
          error:
            "Something went wrong while creating your surprise link. Please try again in a moment.",
        },
        { status: 503 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = createSurpriseRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Please check all fields.",
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (!isPublicIdInSurpriseFolder(data.imagePublicId, data.surpriseId)) {
      return NextResponse.json(
        { error: "Photograph reference does not match your surprise session." },
        { status: 400 }
      );
    }

    // Cryptographically verify that this server uploaded the referenced photo
    if (!verifyUploadProof(data.surpriseId, data.imagePublicId, data.uploadProof)) {
      return NextResponse.json(
        {
          error:
            "Photograph verification failed. Please re-upload your photo and try again.",
        },
        { status: 403 }
      );
    }

    const expiresAt = data.expiresAt ?? null;
    if (expiresAt) {
      const expiryMs = new Date(expiresAt).getTime();
      if (Number.isNaN(expiryMs) || expiryMs <= Date.now()) {
        return NextResponse.json(
          { error: "Expiry date must be in the future." },
          { status: 400 }
        );
      }
    }

    const encrypted = encryptSurprisePayload({
      version: 1,
      surpriseId: data.surpriseId,
      recipientName: data.recipientName,
      senderName: data.senderName,
      note: data.note,
      imagePublicId: data.imagePublicId,
      revealTitle: data.revealTitle,
      revealMessage: data.revealMessage,
      signature: data.signature ? data.signature : undefined,
      preRevealMessage: data.preRevealMessage ? data.preRevealMessage : undefined,
      allowReplay: data.allowReplay,
      gridSize: data.gridSize,
      expiresAt,
    });

    const baseUrl = resolveBaseUrl(request);
    const sharePath = `/s/${encrypted}`;
    const shareUrl = `${baseUrl}${sharePath}`;

    return NextResponse.json(
      {
        payload: encrypted,
        sharePath,
        shareUrl,
        payloadLength: encrypted.length,
      },
      { status: 200 }
    );
  } catch (err) {
    if (err instanceof SurprisePayloadError) {
      if (err.code === "MISSING_CONFIG") {
        console.error("[encrypt] Missing server config:", err.message);
        return NextResponse.json(
          {
            error:
              "Something went wrong while creating your surprise link. Please try again in a moment.",
          },
          { status: 503 }
        );
      }
      const status = err.code === "PAYLOAD_TOO_LARGE" ? 413 : 400;
      return NextResponse.json({ error: err.message, code: err.code }, { status });
    }

    console.error("[encrypt] Error encrypting surprise payload:", err);
    return NextResponse.json(
      { error: "Unable to seal your surprise link right now. Please try again." },
      { status: 500 }
    );
  }
}
