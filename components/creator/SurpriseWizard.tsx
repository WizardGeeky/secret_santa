"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Feather,
  ImagePlus,
  SendHorizontal,
  Sparkles,
  User,
} from "lucide-react";
import { RecipientForm } from "@/components/creator/RecipientForm";
import { NoteEditor } from "@/components/creator/NoteEditor";
import { ImageUploader } from "@/components/creator/ImageUploader";
import { RevealSettings } from "@/components/creator/RevealSettings";
import { ShareLink } from "@/components/creator/ShareLink";
import { Button } from "@/components/ui/Button";
import { getEndOfDayIso } from "@/lib/utils";
import type {
  FragmentGridSize,
  ServiceStatus,
  SurpriseDraft,
  UploadedPhotoInfo,
} from "@/types/surprise";

export const PREVIEW_DRAFT_SESSION_KEY = "secret_santa_ephemeral_preview_v1";

const STEPS = [
  { id: 0, label: "Recipient", icon: User },
  { id: 1, label: "Write Note", icon: Feather },
  { id: 2, label: "Upload Photo", icon: ImagePlus },
  { id: 3, label: "Reveal", icon: Sparkles },
  { id: 4, label: "Preview & Share", icon: SendHorizontal },
];

const INITIAL_DRAFT: SurpriseDraft = {
  recipientName: "",
  senderName: "",
  note: "",
  revealTitle: "Surprise! It's Your Secret Santa!",
  revealMessage:
    "Wishing you a magical Christmas filled with cozy moments, warm laughter, and bright days ahead!",
  signature: "",
  preRevealMessage: "",
  allowReplay: true,
  gridSize: 12,
  expiresAt: "",
  uploadedPhoto: null,
  localPreviewUrl: null,
};

function isFutureExpiryDate(dateStr: string): boolean {
  const iso = getEndOfDayIso(dateStr);
  if (!iso) return false;
  return new Date(iso).getTime() > Date.now();
}

export function SurpriseWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<SurpriseDraft>(INITIAL_DRAFT);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serviceStatus, setServiceStatus] = useState<ServiceStatus | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [payloadLength, setPayloadLength] = useState<number | null>(null);

  const recheckStatus = async () => {
    setCheckingStatus(true);
    try {
      const res = await fetch("/api/status", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as ServiceStatus;
        setServiceStatus(data);
      }
    } catch {
      // Leave status unchanged gracefully
    } finally {
      setCheckingStatus(false);
    }
  };

  // Fetch non-secret server readiness flags
  useEffect(() => {
    let active = true;
    fetch("/api/status", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ServiceStatus | null) => {
        if (active && data) setServiceStatus(data);
      })
      .catch(() => {
        // Leave unknown gracefully
      });
    return () => {
      active = false;
    };
  }, []);

  const invalidateGeneratedLink = () => {
    if (shareUrl) {
      setShareUrl(null);
      setPayloadLength(null);
      setGenerateError(null);
    }
  };

  const updateField = <K extends keyof SurpriseDraft>(
    field: K,
    value: SurpriseDraft[K]
  ) => {
    invalidateGeneratedLink();
    setDraft((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const validateStep = (targetStep: number): boolean => {
    const nextErrors: Record<string, string> = {};

    if (targetStep === 0) {
      if (!draft.recipientName.trim()) {
        nextErrors.recipientName = "Please enter the recipient's name.";
      }
      if (!draft.senderName.trim()) {
        nextErrors.senderName = "Please enter your Secret Santa name.";
      }
    }

    if (targetStep === 1) {
      if (draft.note.trim().length < 5) {
        nextErrors.note = "Write at least 5 characters for your secret note.";
      }
    }

    if (targetStep === 3) {
      if (!draft.revealTitle.trim()) {
        nextErrors.revealTitle = "Please add a reveal headline.";
      }
      if (!draft.revealMessage.trim()) {
        nextErrors.revealMessage = "Please include your Christmas wishes.";
      }
      if (draft.expiresAt && !isFutureExpiryDate(draft.expiresAt)) {
        nextErrors.expiresAt = "Choose a future expiry date or clear it.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    setStep((s) => Math.max(0, s - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUploaded = (info: UploadedPhotoInfo, dataUrl: string) => {
    invalidateGeneratedLink();
    setDraft((prev) => ({
      ...prev,
      uploadedPhoto: info,
      localPreviewUrl: dataUrl,
    }));
  };

  const handleRemovePhoto = () => {
    invalidateGeneratedLink();
    setDraft((prev) => ({
      ...prev,
      uploadedPhoto: null,
      localPreviewUrl: null,
    }));
  };

  const handleOpenPreview = () => {
    try {
      // Ephemeral tab-only draft for /preview (never stored in localStorage)
      window.sessionStorage.setItem(
        PREVIEW_DRAFT_SESSION_KEY,
        JSON.stringify({
          recipientName: draft.recipientName.trim() || "John",
          senderName: draft.senderName.trim() || "Your Secret Santa",
          note:
            draft.note.trim() ||
            "This Christmas, someone has a little surprise waiting for you.",
          revealTitle:
            draft.revealTitle.trim() || "Surprise! It's Your Secret Santa!",
          revealMessage:
            draft.revealMessage.trim() ||
            "Wishing you a joyful, magical Christmas!",
          signature: draft.signature.trim(),
          preRevealMessage: draft.preRevealMessage.trim(),
          allowReplay: draft.allowReplay,
          gridSize: draft.gridSize,
          imageUrl:
            draft.localPreviewUrl ||
            draft.uploadedPhoto?.previewUrl ||
            "/images/sample-surprise.jpg",
        })
      );
    } catch {
      // Ignore sessionStorage quota issues
    }
    router.push("/preview");
  };

  const handleGenerateLink = async () => {
    if (!draft.uploadedPhoto) {
      setGenerateError("Please upload your photograph in Step 3 before generating a link.");
      return;
    }

    setGenerating(true);
    setGenerateError(null);

    try {
      const response = await fetch("/api/surprise/encrypt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          surpriseId: draft.uploadedPhoto.surpriseId,
          uploadProof: draft.uploadedPhoto.uploadProof,
          imagePublicId: draft.uploadedPhoto.publicId,
          recipientName: draft.recipientName.trim(),
          senderName: draft.senderName.trim(),
          note: draft.note.trim(),
          revealTitle: draft.revealTitle.trim(),
          revealMessage: draft.revealMessage.trim(),
          signature: draft.signature.trim(),
          preRevealMessage: draft.preRevealMessage.trim(),
          allowReplay: draft.allowReplay,
          gridSize: draft.gridSize,
          expiresAt: getEndOfDayIso(draft.expiresAt),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setGenerateError(data.error || "Could not seal your surprise link.");
        return;
      }

      setShareUrl(data.shareUrl);
      setPayloadLength(data.payloadLength ?? data.payload?.length ?? null);
    } catch {
      setGenerateError("Network error while sealing your link. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl">
      {/* Stepper indicator */}
      <nav aria-label="Creation steps" className="mb-6 sm:mb-8">
        <div className="mb-2.5 flex items-center justify-between text-xs sm:hidden">
          <span className="font-medium text-champagne-gold">
            Step {step + 1} of {STEPS.length}
          </span>
          <span className="text-lavender-soft">{STEPS[step].label}</span>
        </div>
        <ol className="flex items-center justify-between gap-1.5 sm:gap-2">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === step;
            const completed = idx < step;
            return (
              <li
                key={item.id}
                className="flex flex-1 items-center gap-1.5 sm:gap-2 min-w-0"
              >
                <button
                  type="button"
                  aria-label={`Step ${idx + 1}: ${item.label}`}
                  onClick={() => {
                    if (idx < step || validateStep(step)) {
                      setStep(idx);
                    }
                  }}
                  className={`flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border px-2.5 py-2 text-xs font-medium transition-all cursor-pointer sm:w-auto sm:justify-start sm:px-4 ${
                    active
                      ? "border-champagne-gold/70 bg-champagne-gold/18 text-champagne-gold shadow-[0_0_24px_-10px_rgba(234,203,131,0.5)]"
                      : completed
                      ? "border-christmas-orange/45 bg-christmas-orange/15 text-cream"
                      : "border-lavender/18 bg-white/[0.03] text-lavender/65 hover:border-lavender/40"
                  }`}
                >
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full">
                    {completed ? (
                      <Check className="h-3.5 w-3.5 text-christmas-orange" />
                    ) : (
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <span className="hidden whitespace-nowrap sm:inline">
                    {item.label}
                  </span>
                </button>
                {idx < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`hidden h-px flex-1 md:block ${
                      idx < step ? "bg-christmas-orange/50" : "bg-lavender/15"
                    }`}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Main wizard card */}
      <div className="glass-card rounded-[1.5rem] p-4 sm:rounded-[2rem] sm:p-9">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
          >
            {step === 0 && (
              <RecipientForm
                recipientName={draft.recipientName}
                senderName={draft.senderName}
                errors={{
                  recipientName: errors.recipientName,
                  senderName: errors.senderName,
                }}
                onChange={(field, val) => updateField(field, val)}
              />
            )}

            {step === 1 && (
              <NoteEditor
                recipientName={draft.recipientName}
                note={draft.note}
                signature={draft.signature}
                errors={{
                  note: errors.note,
                  signature: errors.signature,
                }}
                onChange={(field, val) => updateField(field, val)}
              />
            )}

            {step === 2 && (
              <ImageUploader
                uploadedPhoto={draft.uploadedPhoto}
                localPreviewUrl={draft.localPreviewUrl}
                serviceStatus={serviceStatus}
                checkingStatus={checkingStatus}
                onRecheckStatus={recheckStatus}
                onUploaded={handleUploaded}
                onRemove={handleRemovePhoto}
              />
            )}

            {step === 3 && (
              <RevealSettings
                revealTitle={draft.revealTitle}
                revealMessage={draft.revealMessage}
                preRevealMessage={draft.preRevealMessage}
                allowReplay={draft.allowReplay}
                gridSize={draft.gridSize}
                expiresAt={draft.expiresAt}
                errors={{
                  revealTitle: errors.revealTitle,
                  revealMessage: errors.revealMessage,
                  expiresAt: errors.expiresAt,
                }}
                onChange={(field, val) => {
                  if (field === "allowReplay") {
                    updateField("allowReplay", Boolean(val));
                  } else if (field === "gridSize") {
                    updateField("gridSize", val as FragmentGridSize);
                  } else {
                    updateField(field, String(val));
                  }
                }}
              />
            )}

            {step === 4 && (
              <ShareLink
                draft={draft}
                shareUrl={shareUrl}
                payloadLength={payloadLength}
                generating={generating}
                error={generateError}
                serviceStatus={serviceStatus}
                checkingStatus={checkingStatus}
                onRecheckStatus={recheckStatus}
                onGoToUploadStep={() => setStep(2)}
                onGenerate={handleGenerateLink}
                onOpenPreview={handleOpenPreview}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Bottom navigation bar */}
        <div className="mt-7 flex items-center justify-between gap-2.5 border-t border-lavender/12 pt-5 sm:mt-9 sm:gap-4 sm:pt-6">
          <Button
            variant="ghost"
            size="md"
            disabled={step === 0}
            onClick={handleBack}
            className="px-3 text-sm sm:px-5 sm:text-base"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Back</span>
          </Button>

          <p className="hidden text-xs text-lavender/55 sm:block">
            Step {step + 1} of {STEPS.length}
          </p>

          {step < STEPS.length - 1 ? (
            <Button
              variant="primary"
              size="md"
              onClick={handleNext}
              className="px-4 text-sm sm:px-5 sm:text-base"
            >
              <span>
                {step === 2 && !draft.uploadedPhoto ? "Skip for Preview" : "Continue"}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setDraft(INITIAL_DRAFT);
                setShareUrl(null);
                setPayloadLength(null);
                setGenerateError(null);
                setStep(0);
              }}
              className="px-4 text-sm sm:px-5 sm:text-base"
            >
              Start New
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
