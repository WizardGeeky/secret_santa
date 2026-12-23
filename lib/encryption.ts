import crypto from "node:crypto";
import {
  MAX_DECRYPTED_JSON_BYTES,
  MAX_PAYLOAD_PARAM_LENGTH,
  isSurpriseExpired,
  surprisePayloadV1Schema,
} from "@/lib/payload-validation";
import type { SurprisePayloadV1 } from "@/types/surprise";

const ENVELOPE_VERSION = 0x01;
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
const AAD = Buffer.from("secret-santa-aes-256-gcm-v1", "utf8");
const BASE64URL_REGEX = /^[A-Za-z0-9_-]+$/;

export type PayloadErrorCode =
  | "MISSING_CONFIG"
  | "INVALID_FORMAT"
  | "PAYLOAD_TOO_LARGE"
  | "DECRYPTION_FAILED"
  | "INVALID_SCHEMA"
  | "EXPIRED";

export class SurprisePayloadError extends Error {
  readonly code: PayloadErrorCode;

  constructor(code: PayloadErrorCode, message: string) {
    super(message);
    this.name = "SurprisePayloadError";
    this.code = code;
  }
}

function assertServerSide(): void {
  if (typeof window !== "undefined") {
    throw new Error("Encryption utilities must only run on the server.");
  }
}

function parseEncryptionKey(raw: string | undefined): Buffer | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // 64 hex chars => 32 bytes
  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
    return Buffer.from(trimmed, "hex");
  }

  // Standard base64 or base64url encoding of 32 bytes
  const normalized = trimmed.replace(/-/g, "+").replace(/_/g, "/");
  if (/^[A-Za-z0-9+/=]{43,44}$/.test(normalized)) {
    const decoded = Buffer.from(normalized, "base64");
    if (decoded.length === 32) {
      return decoded;
    }
  }

  return null;
}

export function isEncryptionConfigured(): boolean {
  assertServerSide();
  return parseEncryptionKey(process.env.SURPRISE_ENCRYPTION_KEY) !== null;
}

function getEncryptionKey(): Buffer {
  assertServerSide();
  const key = parseEncryptionKey(process.env.SURPRISE_ENCRYPTION_KEY);
  if (!key) {
    throw new SurprisePayloadError(
      "MISSING_CONFIG",
      "Server encryption key is not configured. Set a 32-byte SURPRISE_ENCRYPTION_KEY (64 hex characters)."
    );
  }
  return key;
}

function deriveSubkey(purpose: string): Buffer {
  const master = getEncryptionKey();
  return crypto.createHmac("sha256", master).update(purpose).digest();
}

/**
 * Generates a stateless HMAC proof binding an uploaded Cloudinary public_id
 * and surpriseId to this server's secret so callers cannot reference arbitrary assets.
 */
export function createUploadProof(surpriseId: string, publicId: string): string {
  const subkey = deriveSubkey("upload-proof-v1");
  return crypto
    .createHmac("sha256", subkey)
    .update(`${surpriseId}:${publicId}`)
    .digest("base64url");
}

export function verifyUploadProof(
  surpriseId: string,
  publicId: string,
  proof: string
): boolean {
  if (!proof || proof.length < 32 || proof.length > 128) return false;
  const expected = createUploadProof(surpriseId, publicId);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(proof, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Encrypts a validated SurprisePayloadV1 into a URL-safe AES-256-GCM envelope.
 * Binary layout: [version:1][iv:12][authTag:16][ciphertext:N] -> base64url
 */
export function encryptSurprisePayload(payload: SurprisePayloadV1): string {
  const parsed = surprisePayloadV1Schema.safeParse(payload);
  if (!parsed.success) {
    throw new SurprisePayloadError(
      "INVALID_SCHEMA",
      parsed.error.issues[0]?.message ?? "Invalid surprise payload."
    );
  }

  // Strip undefined optional keys to keep the shareable URL compact
  const compact: Record<string, unknown> = {
    version: 1,
    surpriseId: parsed.data.surpriseId,
    recipientName: parsed.data.recipientName,
    senderName: parsed.data.senderName,
    note: parsed.data.note,
    imagePublicId: parsed.data.imagePublicId,
    revealTitle: parsed.data.revealTitle,
    revealMessage: parsed.data.revealMessage,
    allowReplay: parsed.data.allowReplay,
    expiresAt: parsed.data.expiresAt,
  };
  if (parsed.data.signature) compact.signature = parsed.data.signature;
  if (parsed.data.preRevealMessage) {
    compact.preRevealMessage = parsed.data.preRevealMessage;
  }
  if (parsed.data.gridSize && parsed.data.gridSize !== 12) {
    compact.gridSize = parsed.data.gridSize;
  }

  const plaintext = Buffer.from(JSON.stringify(compact), "utf8");
  if (plaintext.length > MAX_DECRYPTED_JSON_BYTES) {
    throw new SurprisePayloadError(
      "PAYLOAD_TOO_LARGE",
      "Your surprise message is too long for a shareable link. Please shorten your note."
    );
  }

  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });
  cipher.setAAD(AAD);

  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const envelope = Buffer.concat([
    Buffer.from([ENVELOPE_VERSION]),
    iv,
    authTag,
    ciphertext,
  ]);
  const encoded = envelope.toString("base64url");

  if (encoded.length > MAX_PAYLOAD_PARAM_LENGTH) {
    throw new SurprisePayloadError(
      "PAYLOAD_TOO_LARGE",
      "Encrypted link exceeds maximum safe URL length."
    );
  }

  return encoded;
}

/**
 * Decrypts, authenticates, schema-validates, and expiry-checks a URL-safe payload.
 */
export function decryptSurprisePayload(encoded: string): SurprisePayloadV1 {
  const key = getEncryptionKey();

  if (!encoded || typeof encoded !== "string") {
    throw new SurprisePayloadError(
      "INVALID_FORMAT",
      "This surprise link appears to be empty or incomplete."
    );
  }

  if (encoded.length > MAX_PAYLOAD_PARAM_LENGTH) {
    throw new SurprisePayloadError(
      "PAYLOAD_TOO_LARGE",
      "This surprise link is too large and cannot be processed."
    );
  }

  if (!BASE64URL_REGEX.test(encoded)) {
    throw new SurprisePayloadError(
      "INVALID_FORMAT",
      "This surprise link contains unexpected characters."
    );
  }

  let envelope: Buffer;
  try {
    envelope = Buffer.from(encoded, "base64url");
  } catch {
    throw new SurprisePayloadError(
      "INVALID_FORMAT",
      "This surprise link could not be decoded."
    );
  }

  const minHeaderLength = 1 + IV_LENGTH + AUTH_TAG_LENGTH + 2;
  if (envelope.length < minHeaderLength) {
    throw new SurprisePayloadError(
      "INVALID_FORMAT",
      "This surprise link is corrupted or truncated."
    );
  }

  const version = envelope[0];
  if (version !== ENVELOPE_VERSION) {
    throw new SurprisePayloadError(
      "INVALID_FORMAT",
      "This surprise link uses an unsupported version."
    );
  }

  const iv = envelope.subarray(1, 1 + IV_LENGTH);
  const authTag = envelope.subarray(
    1 + IV_LENGTH,
    1 + IV_LENGTH + AUTH_TAG_LENGTH
  );
  const ciphertext = envelope.subarray(1 + IV_LENGTH + AUTH_TAG_LENGTH);

  let plaintext: Buffer;
  try {
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv, {
      authTagLength: AUTH_TAG_LENGTH,
    });
    decipher.setAAD(AAD);
    decipher.setAuthTag(authTag);
    plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  } catch {
    throw new SurprisePayloadError(
      "DECRYPTION_FAILED",
      "This surprise link couldn't be opened. Please make sure you copied the complete link and try again."
    );
  }

  if (plaintext.length > MAX_DECRYPTED_JSON_BYTES) {
    throw new SurprisePayloadError(
      "PAYLOAD_TOO_LARGE",
      "Decrypted surprise data exceeded the maximum permitted size."
    );
  }

  let rawJson: unknown;
  try {
    rawJson = JSON.parse(plaintext.toString("utf8"));
  } catch {
    throw new SurprisePayloadError(
      "INVALID_SCHEMA",
      "Surprise data inside this link is malformed."
    );
  }

  const parsed = surprisePayloadV1Schema.safeParse(rawJson);
  if (!parsed.success) {
    throw new SurprisePayloadError(
      "INVALID_SCHEMA",
      "This surprise link contains invalid or unsupported data."
    );
  }

  if (isSurpriseExpired(parsed.data.expiresAt)) {
    throw new SurprisePayloadError(
      "EXPIRED",
      "This Christmas surprise link has expired."
    );
  }

  return parsed.data;
}
