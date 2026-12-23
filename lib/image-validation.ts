export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MIN_IMAGE_BYTES = 64;

export const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export type DetectedImageFormat = "jpeg" | "png" | "webp";

export interface ImageValidationResult {
  valid: boolean;
  format?: DetectedImageFormat;
  error?: string;
}

/**
 * Inspects file magic bytes to verify the actual binary format matches
 * JPEG, PNG, or WebP rather than trusting file extension or MIME header alone.
 */
export function detectImageFormatFromBytes(bytes: Uint8Array): DetectedImageFormat | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }

  // WebP: "RIFF" .... "WEBP"
  const isRiff =
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46;
  const isWebp =
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;
  if (isRiff && isWebp) {
    return "webp";
  }

  return null;
}

function mimeMatchesFormat(mime: string, format: DetectedImageFormat): boolean {
  if (mime === "image/jpeg" && format === "jpeg") return true;
  if (mime === "image/png" && format === "png") return true;
  if (mime === "image/webp" && format === "webp") return true;
  return false;
}

export function validateUploadedImage(
  buffer: Buffer,
  declaredMimeType: string,
  fileName: string
): ImageValidationResult {
  if (!buffer || buffer.length === 0) {
    return { valid: false, error: "Please select a photograph to upload." };
  }

  if (buffer.length < MIN_IMAGE_BYTES) {
    return { valid: false, error: "The selected file is too small to be a valid image." };
  }

  if (buffer.length > MAX_IMAGE_BYTES) {
    return {
      valid: false,
      error: "Photograph must be 5 MB or smaller. Please choose a lighter image.",
    };
  }

  const lowerName = fileName.toLowerCase();
  const forbiddenExtensions = [
    ".svg",
    ".html",
    ".htm",
    ".js",
    ".ts",
    ".exe",
    ".dll",
    ".bat",
    ".cmd",
    ".sh",
    ".ps1",
    ".php",
    ".py",
    ".xml",
    ".pdf",
  ];
  if (forbiddenExtensions.some((ext) => lowerName.endsWith(ext))) {
    return {
      valid: false,
      error: "Unsupported file type. Only JPEG, PNG, and WebP photographs are allowed.",
    };
  }

  const normalizedMime = declaredMimeType.trim().toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(normalizedMime)) {
    return {
      valid: false,
      error: "Unsupported image type. Please upload a JPEG, PNG, or WebP photograph.",
    };
  }

  const detected = detectImageFormatFromBytes(new Uint8Array(buffer.subarray(0, 16)));
  if (!detected) {
    return {
      valid: false,
      error: "This file does not appear to be a valid JPEG, PNG, or WebP image.",
    };
  }

  if (!mimeMatchesFormat(normalizedMime, detected)) {
    return {
      valid: false,
      error: "The file contents do not match its declared image format.",
    };
  }

  return { valid: true, format: detected };
}
