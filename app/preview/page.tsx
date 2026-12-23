"use client";

import { useSyncExternalStore } from "react";
import { RecipientExperience } from "@/components/recipient/RecipientExperience";
import { PREVIEW_DRAFT_SESSION_KEY } from "@/components/creator/SurpriseWizard";
import type { FragmentGridSize, ResolvedSurprise } from "@/types/surprise";

const FALLBACK_SAMPLE: ResolvedSurprise = {
  surpriseId: "preview-sample-2026",
  recipientName: "John",
  senderName: "Your Secret Santa",
  note: "This Christmas, someone has a little surprise waiting for you.\n\nYou've made someone's journey brighter, and it's time to discover who has been thinking about you.\n\nAre you ready?",
  revealTitle: "Surprise! It's Your Secret Santa!",
  revealMessage:
    "Wishing you a wonderful Christmas filled with warm memories, golden light, and joyful surprises!",
  signature: "Your Secret Santa",
  allowReplay: true,
  gridSize: 12,
  expiresAt: null,
  photos: {
    heroUrl: "/images/sample-surprise.jpg",
    revealUrl: "/images/sample-surprise.jpg",
    previewUrl: "/images/sample-surprise.jpg",
    lqipUrl: "/images/sample-surprise.jpg",
  },
};

function subscribeToDraft() {
  return () => {};
}

function readDraftSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(PREVIEW_DRAFT_SESSION_KEY);
  } catch {
    return null;
  }
}

function getServerSnapshot(): string | null {
  return null;
}

function parseDraft(raw: string | null): ResolvedSurprise {
  if (!raw) return FALLBACK_SAMPLE;
  try {
    const parsed = JSON.parse(raw) as {
      recipientName?: string;
      senderName?: string;
      note?: string;
      revealTitle?: string;
      revealMessage?: string;
      signature?: string;
      preRevealMessage?: string;
      allowReplay?: boolean;
      gridSize?: number;
      imageUrl?: string;
    };
    const imgUrl = parsed.imageUrl || "/images/sample-surprise.jpg";
    const gridSize: FragmentGridSize =
      parsed.gridSize === 10 || parsed.gridSize === 15 ? parsed.gridSize : 12;

    return {
      surpriseId: "preview-draft-2026",
      recipientName: parsed.recipientName || FALLBACK_SAMPLE.recipientName,
      senderName: parsed.senderName || FALLBACK_SAMPLE.senderName,
      note: parsed.note || FALLBACK_SAMPLE.note,
      revealTitle: parsed.revealTitle || FALLBACK_SAMPLE.revealTitle,
      revealMessage: parsed.revealMessage || FALLBACK_SAMPLE.revealMessage,
      signature: parsed.signature || undefined,
      preRevealMessage: parsed.preRevealMessage || undefined,
      allowReplay: parsed.allowReplay ?? true,
      gridSize,
      expiresAt: null,
      photos: {
        heroUrl: imgUrl,
        revealUrl: imgUrl,
        previewUrl: imgUrl,
        lqipUrl: imgUrl,
      },
    };
  } catch {
    return FALLBACK_SAMPLE;
  }
}

export default function PreviewPage() {
  const raw = useSyncExternalStore(
    subscribeToDraft,
    readDraftSnapshot,
    getServerSnapshot
  );
  const surprise = parseDraft(raw);

  return <RecipientExperience surprise={surprise} isPreview />;
}
