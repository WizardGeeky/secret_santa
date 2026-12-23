import type { Metadata } from "next";
import { Snowfall } from "@/components/animations/Snowfall";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { SurpriseWizard } from "@/components/creator/SurpriseWizard";

export const metadata: Metadata = {
  title: "Create Your Secret Santa Surprise Online",
  description:
    "Design a personalized Secret Santa surprise in 5 easy steps. Write a handwritten Christmas letter, upload and crop your photo, generate a QR code or WhatsApp link, and preview before sharing.",
  alternates: {
    canonical: "/create",
  },
  openGraph: {
    title: "Create Your Secret Santa Surprise Online",
    description:
      "Write a handwritten secret note, upload your photograph, and share a private encrypted Christmas reveal link with friends, family, or coworkers.",
    url: "/create",
  },
};

export default function CreatePage() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Snowfall density={20} />
      <SiteHeader />

      <main className="relative z-20 mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-champagne-gold">
            Secret Santa Studio
          </p>
          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-snow sm:text-5xl">
            Craft Your Christmas Surprise
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-lavender/80 sm:text-base">
            Follow five simple steps to wrap a heartfelt letter and photograph
            into one private surprise link.
          </p>
        </div>

        <SurpriseWizard />
      </main>

      <SiteFooter />
    </div>
  );
}
