export type FragmentGridSize = 10 | 12 | 15;

export interface SurprisePayloadV1 {
  version: 1;
  surpriseId: string;
  recipientName: string;
  senderName: string;
  note: string;
  imagePublicId: string;
  revealTitle: string;
  revealMessage: string;
  signature?: string;
  preRevealMessage?: string;
  allowReplay: boolean;
  gridSize?: FragmentGridSize;
  expiresAt: string | null;
}

export interface OptimizedPhotoUrls {
  heroUrl: string;
  revealUrl: string;
  previewUrl: string;
  lqipUrl: string;
}

export interface ResolvedSurprise {
  surpriseId: string;
  recipientName: string;
  senderName: string;
  note: string;
  revealTitle: string;
  revealMessage: string;
  signature?: string;
  preRevealMessage?: string;
  allowReplay: boolean;
  gridSize: FragmentGridSize;
  expiresAt: string | null;
  photos: OptimizedPhotoUrls;
}

export interface UploadedPhotoInfo {
  surpriseId: string;
  publicId: string;
  uploadProof: string;
  previewUrl: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

export interface SurpriseDraft {
  recipientName: string;
  senderName: string;
  note: string;
  revealTitle: string;
  revealMessage: string;
  signature: string;
  preRevealMessage: string;
  allowReplay: boolean;
  gridSize: FragmentGridSize;
  expiresAt: string; // empty string for no expiry, or YYYY-MM-DD
  uploadedPhoto: UploadedPhotoInfo | null;
  localPreviewUrl: string | null; // ephemeral preview only inside current tab session
}

export interface ServiceStatus {
  cloudinaryConfigured: boolean;
  encryptionConfigured: boolean;
}
