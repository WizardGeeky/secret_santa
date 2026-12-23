import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  buildOptimizedPhotoUrls,
  isCloudinaryConfigured,
  uploadSantaPhoto,
} from "@/lib/cloudinary";
import { createUploadProof, isEncryptionConfigured } from "@/lib/encryption";
import { MAX_IMAGE_BYTES, validateUploadedImage } from "@/lib/image-validation";

export async function POST(request: Request) {
  try {
    if (!isCloudinaryConfigured()) {
      console.error("[upload] Cloudinary credentials are not configured.");
      return NextResponse.json(
        {
          error:
            "Something went wrong while uploading your photo. Please try again in a moment.",
        },
        { status: 503 }
      );
    }

    if (!isEncryptionConfigured()) {
      console.error("[upload] SURPRISE_ENCRYPTION_KEY is not configured.");
      return NextResponse.json(
        {
          error:
            "Something went wrong while uploading your photo. Please try again in a moment.",
        },
        { status: 503 }
      );
    }

    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader) {
      const contentLength = Number(contentLengthHeader);
      if (Number.isFinite(contentLength) && contentLength > MAX_IMAGE_BYTES + 1024 * 256) {
        return NextResponse.json(
          { error: "Upload exceeds the 5 MB photograph size limit." },
          { status: 413 }
        );
      }
    }

    const formData = await request.formData();
    const fileEntry = formData.get("file");

    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a JPEG, PNG, or WebP photograph." },
        { status: 400 }
      );
    }

    const arrayBuffer = await fileEntry.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const validation = validateUploadedImage(
      buffer,
      fileEntry.type || "",
      fileEntry.name || "photo"
    );

    if (!validation.valid || !validation.format) {
      return NextResponse.json(
        { error: validation.error ?? "Invalid photograph file." },
        { status: 400 }
      );
    }

    const surpriseId = crypto.randomUUID();
    const uploaded = await uploadSantaPhoto(buffer, surpriseId, validation.format);
    const uploadProof = createUploadProof(surpriseId, uploaded.publicId);
    const urls = buildOptimizedPhotoUrls(uploaded.publicId);

    return NextResponse.json(
      {
        surpriseId,
        publicId: uploaded.publicId,
        uploadProof,
        previewUrl: urls.previewUrl,
        width: uploaded.width,
        height: uploaded.height,
        format: uploaded.format,
        bytes: uploaded.bytes,
      },
      { status: 200 }
    );
  } catch (err) {
    // Detailed diagnostic stays strictly in server logs; end users get a clean message
    const safeMsg = err instanceof Error ? err.message : "Unknown upload error";
    console.error("[upload] Error uploading photograph:", safeMsg);
    return NextResponse.json(
      {
        error:
          "Something went wrong while uploading your photo. Please try again in a moment.",
      },
      { status: 500 }
    );
  }
}
