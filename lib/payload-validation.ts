import { z } from "zod";
import type { FragmentGridSize } from "@/types/surprise";

export const CLOUDINARY_FOLDER_ROOT = "secret_santa";
export const CLOUDINARY_YEAR = "2026";

export const MAX_PAYLOAD_PARAM_LENGTH = 8192;
export const MAX_DECRYPTED_JSON_BYTES = 4096;

export const ALLOWED_GRID_SIZES: readonly FragmentGridSize[] = [10, 12, 15];

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const CLOUDINARY_PUBLIC_ID_REGEX =
  /^secret_santa\/2026\/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function buildExpectedPublicId(surpriseId: string, imageId: string): string {
  return `${CLOUDINARY_FOLDER_ROOT}/${CLOUDINARY_YEAR}/${surpriseId}/${imageId}`;
}

export function isPublicIdInSurpriseFolder(
  publicId: string,
  surpriseId: string
): boolean {
  if (!isValidSurpriseId(surpriseId) || !isValidCloudinaryPublicId(publicId)) {
    return false;
  }
  const prefix = `${CLOUDINARY_FOLDER_ROOT}/${CLOUDINARY_YEAR}/${surpriseId}/`.toLowerCase();
  return publicId.toLowerCase().startsWith(prefix);
}

export function isValidSurpriseId(id: string): boolean {
  return UUID_REGEX.test(id);
}

export function isValidCloudinaryPublicId(publicId: string): boolean {
  if (!publicId || publicId.length > 120) return false;
  if (publicId.includes("..") || publicId.includes("\\") || publicId.includes("?")) {
    return false;
  }
  return CLOUDINARY_PUBLIC_ID_REGEX.test(publicId);
}

function isValidIsoTimestamp(value: string): boolean {
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && /^\d{4}-\d{2}-\d{2}T/.test(value);
}

export const surprisePayloadV1Schema = z
  .object({
    version: z.literal(1),
    surpriseId: z.string().regex(UUID_REGEX, "Invalid surprise ID"),
    recipientName: z
      .string()
      .trim()
      .min(1, "Recipient name is required")
      .max(60, "Recipient name must be 60 characters or fewer"),
    senderName: z
      .string()
      .trim()
      .min(1, "Secret Santa name is required")
      .max(60, "Secret Santa name must be 60 characters or fewer"),
    note: z
      .string()
      .trim()
      .min(5, "Write a slightly longer secret note (at least 5 characters)")
      .max(1200, "Secret note must be 1,200 characters or fewer"),
    imagePublicId: z
      .string()
      .trim()
      .refine(isValidCloudinaryPublicId, "Invalid photograph reference"),
    revealTitle: z
      .string()
      .trim()
      .min(1, "Reveal headline is required")
      .max(90, "Reveal headline must be 90 characters or fewer"),
    revealMessage: z
      .string()
      .trim()
      .min(1, "Christmas wishes message is required")
      .max(500, "Christmas wishes must be 500 characters or fewer"),
    signature: z
      .string()
      .trim()
      .max(80, "Signature must be 80 characters or fewer")
      .optional(),
    preRevealMessage: z
      .string()
      .trim()
      .max(160, "Teaser message must be 160 characters or fewer")
      .optional(),
    allowReplay: z.boolean().default(true),
    gridSize: z
      .union([z.literal(10), z.literal(12), z.literal(15)])
      .optional(),
    expiresAt: z
      .string()
      .refine(isValidIsoTimestamp, "Invalid expiry timestamp")
      .nullable()
      .default(null),
  })
  .strict()
  .superRefine((val, ctx) => {
    if (!isPublicIdInSurpriseFolder(val.imagePublicId, val.surpriseId)) {
      ctx.addIssue({
        code: "custom",
        path: ["imagePublicId"],
        message: "Photograph reference does not match surprise folder",
      });
    }
  });

export const createSurpriseRequestSchema = z.object({
  surpriseId: z.string().regex(UUID_REGEX, "Invalid surprise ID"),
  uploadProof: z.string().min(32).max(128),
  recipientName: z
    .string()
    .trim()
    .min(1, "Recipient name is required")
    .max(60, "Recipient name must be 60 characters or fewer"),
  senderName: z
    .string()
    .trim()
    .min(1, "Secret Santa name is required")
    .max(60, "Secret Santa name must be 60 characters or fewer"),
  note: z
    .string()
    .trim()
    .min(5, "Write a slightly longer secret note (at least 5 characters)")
    .max(1200, "Secret note must be 1,200 characters or fewer"),
  imagePublicId: z
    .string()
    .trim()
    .refine(isValidCloudinaryPublicId, "Invalid photograph reference"),
  revealTitle: z
    .string()
    .trim()
    .min(1, "Reveal headline is required")
    .max(90, "Reveal headline must be 90 characters or fewer"),
  revealMessage: z
    .string()
    .trim()
    .min(1, "Christmas wishes message is required")
    .max(500, "Christmas wishes must be 500 characters or fewer"),
  signature: z.string().trim().max(80).optional().or(z.literal("")),
  preRevealMessage: z.string().trim().max(160).optional().or(z.literal("")),
  allowReplay: z.boolean().default(true),
  gridSize: z.union([z.literal(10), z.literal(12), z.literal(15)]).default(12),
  expiresAt: z
    .string()
    .refine(isValidIsoTimestamp, "Invalid expiry timestamp")
    .nullable()
    .optional(),
});

export function isSurpriseExpired(expiresAt: string | null): boolean {
  if (!expiresAt) return false;
  const expiryMs = new Date(expiresAt).getTime();
  if (Number.isNaN(expiryMs)) return true;
  return Date.now() > expiryMs;
}
