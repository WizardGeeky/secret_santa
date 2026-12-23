import crypto from "node:crypto";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import {
  CLOUDINARY_FOLDER_ROOT,
  CLOUDINARY_YEAR,
  isValidCloudinaryPublicId,
  isValidSurpriseId,
} from "@/lib/payload-validation";
import type { DetectedImageFormat } from "@/lib/image-validation";
import type { OptimizedPhotoUrls } from "@/types/surprise";

function assertServerSide(): void {
  if (typeof window !== "undefined") {
    throw new Error("Cloudinary utilities must only run on the server.");
  }
}

export function isCloudinaryConfigured(): boolean {
  assertServerSide();
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

function configureCloudinary() {
  assertServerSide();
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return cloudinary;
}

export interface CloudinaryUploadResult {
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

/**
 * Ensures a Cloudinary folder exists (creates it if missing, ignoring
 * already-exists conflicts). Never logs credentials or raw request options.
 */
export async function ensureCloudinaryFolder(folderPath: string): Promise<void> {
  const client = configureCloudinary();
  const normalized = folderPath.replace(/^\/+|\/+$/g, "");
  if (!normalized || normalized.includes("..")) {
    throw new Error("Invalid Cloudinary folder path.");
  }

  try {
    await client.api.create_folder(normalized);
  } catch (err: unknown) {
    const status =
      (err as { http_code?: number; error?: { http_code?: number } })?.http_code ??
      (err as { error?: { http_code?: number } })?.error?.http_code;
    const message =
      (err as { message?: string; error?: { message?: string } })?.error?.message ??
      (err as { message?: string })?.message ??
      "";
    if (status === 409 || /already exists/i.test(message)) {
      return;
    }
    throw new Error(
      `Failed to ensure Cloudinary folder (${status ?? "unknown"}): ${message || "unknown error"}`
    );
  }
}

/**
 * Streams a validated image buffer directly into the restricted folder:
 * secret_santa/2026/{surpriseId}/{uniqueImageUuid}
 * Generates a fresh UUID filename for every upload to prevent collisions.
 */
export async function uploadSantaPhoto(
  buffer: Buffer,
  surpriseId: string,
  detectedFormat: DetectedImageFormat
): Promise<CloudinaryUploadResult> {
  if (!isValidSurpriseId(surpriseId)) {
    throw new Error("Invalid surprise identifier generated.");
  }

  const client = configureCloudinary();
  const yearFolder = `${CLOUDINARY_FOLDER_ROOT}/${CLOUDINARY_YEAR}`;
  const folder = `${yearFolder}/${surpriseId}`;
  const imageUuid = crypto.randomUUID();

  // Ensure the root and year folders exist before uploading
  await ensureCloudinaryFolder(CLOUDINARY_FOLDER_ROOT);
  await ensureCloudinaryFolder(yearFolder);
  await ensureCloudinaryFolder(folder);

  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    const uploadStream = client.uploader.upload_stream(
      {
        folder,
        public_id: imageUuid,
        display_name: imageUuid,
        resource_type: "image",
        type: "upload",
        overwrite: false,
        unique_filename: false,
        use_filename: false,
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        tags: [CLOUDINARY_FOLDER_ROOT, CLOUDINARY_YEAR],
        context: {
          app: CLOUDINARY_FOLDER_ROOT,
          year: CLOUDINARY_YEAR,
          detected_format: detectedFormat,
        },
        transformation: [
          {
            width: 1800,
            height: 1800,
            crop: "limit",
            quality: "auto:good",
          },
        ],
      },
      (error, res) => {
        if (error) {
          reject(
            new Error(
              `Cloudinary upload failed (${error.http_code ?? "unknown"}): ${error.message || "upload error"}`
            )
          );
          return;
        }
        if (!res) {
          reject(new Error("Cloudinary returned an empty response."));
          return;
        }
        resolve(res);
      }
    );

    uploadStream.end(buffer);
  });

  if (!isValidCloudinaryPublicId(result.public_id)) {
    throw new Error("Uploaded photograph path failed folder verification.");
  }

  return {
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  };
}

/**
 * Builds server-generated responsive Cloudinary delivery URLs after strictly
 * validating the public_id belongs to the secret_santa/2026 namespace.
 */
export function buildOptimizedPhotoUrls(publicId: string): OptimizedPhotoUrls {
  if (!isValidCloudinaryPublicId(publicId)) {
    throw new Error("Invalid Cloudinary public_id folder scope.");
  }

  const client = configureCloudinary();

  const heroUrl = client.url(publicId, {
    secure: true,
    resource_type: "image",
    type: "upload",
    transformation: [
      { width: 1200, crop: "limit" },
      { quality: "auto:good", fetch_format: "auto" },
    ],
  });

  const revealUrl = client.url(publicId, {
    secure: true,
    resource_type: "image",
    type: "upload",
    transformation: [
      { width: 960, crop: "limit" },
      { quality: "auto:best", fetch_format: "auto" },
    ],
  });

  const previewUrl = client.url(publicId, {
    secure: true,
    resource_type: "image",
    type: "upload",
    transformation: [
      { width: 720, crop: "limit" },
      { quality: "auto:good", fetch_format: "auto" },
    ],
  });

  const lqipUrl = client.url(publicId, {
    secure: true,
    resource_type: "image",
    type: "upload",
    transformation: [
      { width: 64, crop: "limit" },
      { effect: "blur:600", quality: 20, fetch_format: "auto" },
    ],
  });

  return { heroUrl, revealUrl, previewUrl, lqipUrl };
}
