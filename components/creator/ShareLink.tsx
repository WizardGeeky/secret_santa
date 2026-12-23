"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  ImagePlus,
  Lock,
  MessageCircle,
  RefreshCw,
  Share2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buildWhatsAppShareUrl, formatShortDate } from "@/lib/utils";
import type { ServiceStatus, SurpriseDraft } from "@/types/surprise";

interface ShareLinkProps {
  draft: SurpriseDraft;
  shareUrl: string | null;
  payloadLength: number | null;
  generating: boolean;
  error: string | null;
  serviceStatus: ServiceStatus | null;
  checkingStatus?: boolean;
  onRecheckStatus?: () => void;
  onGoToUploadStep?: () => void;
  onGenerate: () => void;
  onOpenPreview: () => void;
}

export function ShareLink({
  draft,
  shareUrl,
  payloadLength,
  generating,
  error,
  serviceStatus,
  checkingStatus = false,
  onRecheckStatus,
  onGoToUploadStep,
  onGenerate,
  onOpenPreview,
}: ShareLinkProps) {
  const [copied, setCopied] = useState(false);
  const [qrState, setQrState] = useState<{
    forUrl: string;
    dataUrl: string | null;
    tooLong: boolean;
  } | null>(null);

  useEffect(() => {
    if (!shareUrl) return;

    let cancelled = false;
    QRCode.toDataURL(shareUrl, {
      errorCorrectionLevel: "L",
      margin: 2,
      width: 320,
      color: {
        dark: "#16092B",
        light: "#FFF9F2",
      },
    })
      .then((url) => {
        if (!cancelled) {
          setQrState({ forUrl: shareUrl, dataUrl: url, tooLong: false });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setQrState({ forUrl: shareUrl, dataUrl: null, tooLong: true });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [shareUrl]);

  const qrDataUrl = qrState?.forUrl === shareUrl ? qrState.dataUrl : null;
  const qrTooLong = qrState?.forUrl === shareUrl ? qrState.tooLong : false;

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Clipboard fallback ignored gracefully
    }
  };

  const handleNativeShare = async () => {
    if (!shareUrl) return;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `A Secret Santa Surprise for ${draft.recipientName}`,
          text: `Someone has a Christmas surprise waiting for you! 🎅🎄`,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled; fall back to copy
      }
    }
    await handleCopy();
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `secret-santa-${draft.recipientName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "surprise"}-qr.png`;
    link.click();
  };

  const cloudReady =
    serviceStatus === null ||
    (serviceStatus.encryptionConfigured && serviceStatus.cloudinaryConfigured);
  const canSeal = Boolean(draft.uploadedPhoto) && cloudReady;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-snow sm:text-3xl">
          {shareUrl ? "Your Magic Link Is Ready!" : "Preview & Seal Your Surprise"}
        </h2>
        <p className="mt-2 text-sm text-lavender/78">
          {shareUrl
            ? "Share this private link with your recipient via WhatsApp, QR code, or copy-paste."
            : "Preview the full recipient experience first, then create your private surprise link."}
        </p>
      </div>

      {/* Summary card */}
      <div className="grid gap-5 rounded-3xl border border-lavender/20 bg-abyss/45 p-5 sm:grid-cols-12 sm:p-6">
        <div className="sm:col-span-4">
          <div className="overflow-hidden rounded-2xl border border-champagne-gold/35 bg-deep">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={
                draft.localPreviewUrl ||
                draft.uploadedPhoto?.previewUrl ||
                "/images/sample-surprise.jpg"
              }
              alt="Surprise photo summary"
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          {!draft.uploadedPhoto && (
            <p className="mt-2 text-center text-[11px] text-christmas-orange">
              Demo photo shown in preview. Upload your real photo in Step 3 to
              generate a link.
            </p>
          )}
        </div>

        <div className="flex flex-col justify-between gap-4 sm:col-span-8">
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-[0.14em] text-lavender/55">
                Recipient
              </dt>
              <dd className="mt-0.5 font-serif text-lg text-snow">
                {draft.recipientName || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.14em] text-lavender/55">
                Secret Santa
              </dt>
              <dd className="mt-0.5 font-serif text-lg text-champagne-gold">
                {draft.senderName || "—"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-[0.14em] text-lavender/55">
                Secret Note Excerpt
              </dt>
              <dd className="mt-1 line-clamp-3 font-handwriting text-xl leading-snug text-cream/90">
                {draft.note || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.14em] text-lavender/55">
                Reveal Grid
              </dt>
              <dd className="mt-0.5 text-lavender-soft">
                {draft.gridSize}×{draft.gridSize} fragments ·{" "}
                {draft.allowReplay ? "Replay enabled" : "Single view"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.14em] text-lavender/55">
                Link Expiry
              </dt>
              <dd className="mt-0.5 text-lavender-soft">
                {draft.expiresAt
                  ? formatShortDate(`${draft.expiresAt}T23:59:59.999Z`)
                  : "Never expires"}
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:flex-wrap sm:gap-3">
            <Button
              variant="gold"
              size="md"
              onClick={onOpenPreview}
              className="w-full sm:w-auto"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>Preview Experience</span>
            </Button>

            {!shareUrl && (
              <Button
                variant="primary"
                size="md"
                disabled={generating || !canSeal}
                onClick={onGenerate}
                className="w-full sm:w-auto"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>
                  {generating ? "Creating Link..." : "Create Surprise Link"}
                </span>
              </Button>
            )}
          </div>

          {!shareUrl && !draft.uploadedPhoto && (
            <div className="flex flex-col gap-2.5 rounded-2xl border border-christmas-orange/35 bg-christmas-orange/12 p-3.5 text-xs text-cream sm:flex-row sm:items-center sm:justify-between">
              <p className="leading-relaxed">
                <strong>Why is Generate Link disabled?</strong> You haven&apos;t
                uploaded a photograph in Step 3 yet.
              </p>
              {onGoToUploadStep && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onGoToUploadStep}
                  className="w-full shrink-0 sm:w-auto"
                >
                  <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Go to Upload Photo</span>
                </Button>
              )}
            </div>
          )}

          {!shareUrl && draft.uploadedPhoto && !cloudReady && (
            <div className="flex flex-col gap-2.5 rounded-2xl border border-champagne-gold/35 bg-champagne-gold/10 p-3.5 text-xs text-champagne-gold sm:flex-row sm:items-center sm:justify-between">
              <p className="leading-relaxed">
                Something went wrong — link creation is temporarily unavailable.
                Please try again in a moment.
              </p>
              {onRecheckStatus && (
                <Button
                  variant="gold"
                  size="sm"
                  disabled={checkingStatus}
                  onClick={onRecheckStatus}
                  className="w-full shrink-0 sm:w-auto"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${checkingStatus ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  <span>{checkingStatus ? "Checking..." : "Try Again"}</span>
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-christmas-orange/45 bg-christmas-orange/15 px-4 py-3 text-sm text-cream"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-christmas-orange" />
          <span>{error}</span>
        </div>
      )}

      {/* Shareable encrypted link + QR panel */}
      {shareUrl && (
        <div className="glass-card-gold space-y-6 rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-champagne-gold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Private Surprise Link</span>
            </p>
            {payloadLength !== null && (
              <span className="text-xs text-lavender/65">Ready to share</span>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="Encrypted Secret Santa share link"
              onFocus={(e) => e.currentTarget.select()}
              className="min-w-0 w-full flex-1 rounded-2xl border border-champagne-gold/35 bg-abyss/80 px-4 py-3 font-mono text-xs text-snow sm:text-sm"
            />
            <Button
              variant="primary"
              size="md"
              onClick={handleCopy}
              className="w-full shrink-0 sm:w-auto"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy Link</span>
                </>
              )}
            </Button>
          </div>

          <div className="grid items-center gap-6 md:grid-cols-12">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3 md:col-span-7">
              <a
                href={buildWhatsAppShareUrl(shareUrl, draft.recipientName)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-5 py-2.5 text-sm font-medium text-emerald-100 transition-colors hover:bg-emerald-500/30 sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Share on WhatsApp</span>
              </a>

              <Button
                variant="secondary"
                size="md"
                onClick={handleNativeShare}
                className="w-full sm:w-auto"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>Share...</span>
              </Button>

              <a
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-champagne-gold/40 bg-champagne-gold/12 px-5 py-2.5 text-sm font-medium text-champagne-gold transition-colors hover:bg-champagne-gold/22 sm:w-auto"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span>Open Surprise</span>
              </a>

              <p className="w-full pt-2 text-xs leading-relaxed text-lavender/65">
                Anyone with this link can open your surprise. To make changes
                later, simply create a new link.
              </p>
            </div>

            <div className="flex flex-col items-center md:col-span-5">
              {qrDataUrl ? (
                <>
                  <div className="rounded-2xl border border-champagne-gold/40 bg-snow p-3 shadow-xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qrDataUrl}
                      alt="QR code for your Secret Santa surprise link"
                      className="h-36 w-36"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadQr}
                    className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-champagne-gold hover:text-snow cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download QR Code</span>
                  </button>
                </>
              ) : qrTooLong ? (
                <p className="rounded-2xl border border-lavender/20 bg-abyss/45 p-4 text-center text-xs text-lavender/70">
                  Your note is very rich, so this encrypted link exceeds standard
                  QR capacity. Use Copy Link or WhatsApp instead!
                </p>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
