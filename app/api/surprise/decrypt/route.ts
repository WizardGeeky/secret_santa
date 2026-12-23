import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildOptimizedPhotoUrls,
  isCloudinaryConfigured,
} from "@/lib/cloudinary";
import {
  SurprisePayloadError,
  decryptSurprisePayload,
} from "@/lib/encryption";
import type { ResolvedSurprise } from "@/types/surprise";

const decryptBodySchema = z.object({
  payload: z.string().min(1, "Payload is required"),
});

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = decryptBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Missing encrypted surprise payload." },
        { status: 400 }
      );
    }

    const decrypted = decryptSurprisePayload(parsed.data.payload);

    if (!isCloudinaryConfigured()) {
      console.error("[decrypt] Cloudinary credentials are not configured.");
      return NextResponse.json(
        {
          error:
            "Something went wrong while opening this surprise. Please try again in a moment.",
        },
        { status: 503 }
      );
    }

    const photos = buildOptimizedPhotoUrls(decrypted.imagePublicId);

    const surprise: ResolvedSurprise = {
      surpriseId: decrypted.surpriseId,
      recipientName: decrypted.recipientName,
      senderName: decrypted.senderName,
      note: decrypted.note,
      revealTitle: decrypted.revealTitle,
      revealMessage: decrypted.revealMessage,
      signature: decrypted.signature,
      preRevealMessage: decrypted.preRevealMessage,
      allowReplay: decrypted.allowReplay,
      gridSize: decrypted.gridSize ?? 12,
      expiresAt: decrypted.expiresAt,
      photos,
    };

    return NextResponse.json(
      { surprise },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (err) {
    if (err instanceof SurprisePayloadError) {
      if (err.code === "MISSING_CONFIG") {
        console.error("[decrypt] Missing server config:", err.message);
        return NextResponse.json(
          {
            error:
              "Something went wrong while opening this surprise. Please try again in a moment.",
          },
          { status: 503 }
        );
      }
      const status =
        err.code === "EXPIRED"
          ? 410
          : err.code === "PAYLOAD_TOO_LARGE"
          ? 413
          : 400;
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status }
      );
    }

    console.error("[decrypt] Error decrypting payload:", err);
    return NextResponse.json(
      { error: "Unable to open this surprise link right now." },
      { status: 500 }
    );
  }
}
