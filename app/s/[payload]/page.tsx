import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Clock, Gift, ShieldAlert, Sparkles } from "lucide-react";
import {
  buildOptimizedPhotoUrls,
  isCloudinaryConfigured,
} from "@/lib/cloudinary";
import {
  SurprisePayloadError,
  decryptSurprisePayload,
} from "@/lib/encryption";
import { Snowfall } from "@/components/animations/Snowfall";
import { LinkButton } from "@/components/ui/Button";
import { RecipientExperience } from "@/components/recipient/RecipientExperience";
import type { ResolvedSurprise } from "@/types/surprise";

export const metadata: Metadata = {
  title: "A Secret Santa Surprise",
  description: "Someone sent you a private Christmas surprise.",
  robots: {
    index: false,
    follow: false,
  },
};

function SurpriseErrorView({
  title,
  description,
  variant = "invalid",
}: {
  title: string;
  description: string;
  variant?: "expired" | "config" | "invalid";
}) {
  const Icon =
    variant === "expired"
      ? Clock
      : variant === "config"
      ? ShieldAlert
      : Sparkles;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-16 text-center">
      <Snowfall density={28} />
      <div className="glass-card relative z-20 mx-auto max-w-lg rounded-[2rem] p-8 sm:p-10">
        <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full border border-champagne-gold/40 bg-midnight/80 text-christmas-orange shadow-lg">
          <Icon className="h-7 w-7" strokeWidth={1.7} />
        </span>

        <p className="mt-6 text-xs font-medium uppercase tracking-[0.22em] text-champagne-gold">
          Secret Santa · 2026
        </p>

        <h1 className="mt-3 font-serif text-3xl font-semibold text-snow">
          {title}
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-lavender/80 sm:text-base">
          {description}
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <LinkButton href="/create" variant="primary" size="md">
            <Gift className="h-4 w-4" aria-hidden="true" />
            <span>Create a New Surprise</span>
          </LinkButton>
          <LinkButton href="/" variant="secondary" size="md">
            Back to Home
          </LinkButton>
        </div>
      </div>
    </div>
  );
}

async function SurpriseLoader({
  params,
}: {
  params: Promise<{ payload: string }>;
}) {
  await connection();
  const { payload } = await params;

  let resolved: ResolvedSurprise | null = null;
  let errorState: {
    variant: "expired" | "config" | "invalid";
    title: string;
    description: string;
  } | null = null;

  try {
    const decodedParam = decodeURIComponent(payload);
    const decrypted = decryptSurprisePayload(decodedParam);

    if (!isCloudinaryConfigured()) {
      console.error("[surprise-page] Cloudinary credentials are not configured.");
      errorState = {
        variant: "config",
        title: "Something Went Wrong",
        description:
          "We couldn't open this surprise right now. Please try again in a moment.",
      };
    } else {
      const photos = buildOptimizedPhotoUrls(decrypted.imagePublicId);

      resolved = {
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
    }
  } catch (err) {
    if (err instanceof SurprisePayloadError) {
      if (err.code === "EXPIRED") {
        errorState = {
          variant: "expired",
          title: "This Christmas Surprise Has Expired",
          description:
            "The expiry date chosen by your Secret Santa has passed. Ask them to seal a fresh link so the magic can begin again.",
        };
      } else if (err.code === "MISSING_CONFIG") {
        console.error("[surprise-page] Missing encryption config:", err.message);
        errorState = {
          variant: "config",
          title: "Something Went Wrong",
          description:
            "We couldn't open this surprise right now. Please try again in a moment.",
        };
      } else {
        errorState = {
          variant: "invalid",
          title: "We Couldn't Verify This Link",
          description: err.message,
        };
      }
    } else {
      errorState = {
        variant: "invalid",
        title: "We Couldn't Open This Surprise",
        description:
          "This link appears damaged or incomplete. Please check that you copied the entire URL and try again.",
      };
    }
  }

  if (errorState || !resolved) {
    return (
      <SurpriseErrorView
        variant={errorState?.variant ?? "invalid"}
        title={errorState?.title ?? "We Couldn't Open This Surprise"}
        description={
          errorState?.description ??
          "This link appears damaged or incomplete. Please check that you copied the entire URL and try again."
        }
      />
    );
  }

  return <RecipientExperience surprise={resolved} />;
}

function SurpriseLoadingState() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="h-12 w-12 animate-spin rounded-full border-2 border-champagne-gold/25 border-t-champagne-gold" />
      <p className="mt-5 font-serif text-xl text-snow">
        Unsealing your surprise...
      </p>
      <p className="mt-2 text-xs uppercase tracking-[0.22em] text-champagne-gold/75">
        Opening your secret letter
      </p>
    </div>
  );
}

export default function SurprisePage({
  params,
}: {
  params: Promise<{ payload: string }>;
}) {
  return (
    <Suspense fallback={<SurpriseLoadingState />}>
      <SurpriseLoader params={params} />
    </Suspense>
  );
}
