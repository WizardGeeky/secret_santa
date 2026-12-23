import type { Metadata } from "next";
import { Snowfall } from "@/components/animations/Snowfall";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { LinkButton } from "@/components/ui/Button";
import {
  Clock,
  EyeOff,
  Gift,
  Image as ImageIcon,
  Lock,
  Sparkles,
  Wand2,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About Secret Santa & Privacy",
  description:
    "Discover how Secret Santa creates unforgettable online Christmas surprises with private shareable links, heartfelt letters, and magical photo reveals.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Secret Santa & Privacy",
    description:
      "Learn how Secret Santa keeps your secret letters and holiday photographs private and simple to share.",
    url: "/about",
  },
};

const pillars = [
  {
    icon: Lock,
    title: "Private by Design",
    text: "Your surprise note, names, and wishes are locked directly inside the private link you share — so nobody sees your message unless you send them the link.",
  },
  {
    icon: ImageIcon,
    title: "Your Real Photographs",
    text: "Upload any favorite JPEG, PNG, or WebP photo up to 5 MB. Crop it cleanly, and we'll keep it crisp and ready for the big reveal moment.",
  },
  {
    icon: Gift,
    title: "No Sign-Up Required",
    text: "Create and open surprises right in any phone or computer browser. There are no accounts to create, no passwords to remember, and nothing to install.",
  },
  {
    icon: Sparkles,
    title: "Made to Be Felt",
    text: "From the crimson wax-sealed envelope and cream stationery to the fragment-by-fragment photo reveal and confetti, every detail is crafted to feel warm and memorable.",
  },
];

const goodToKnow = [
  {
    icon: EyeOff,
    text: "Anyone who holds the complete link can open your surprise, so share it only with the person it's meant for. Search engines are blocked from indexing surprise links.",
  },
  {
    icon: Wand2,
    text: "Once a link is created, its note and photo can't be edited later. If you'd like to change anything, simply make a fresh link.",
  },
  {
    icon: Clock,
    text: "You can optionally set an expiry date when creating a surprise. After that date passes, the link will no longer open.",
  },
];

export default function AboutPage() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Snowfall density={20} />
      <SiteHeader />

      <main className="relative z-20 mx-auto w-full max-w-5xl flex-1 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-champagne-gold">
            About the Experience
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-snow sm:text-5xl">
            Crafted for Wonder, Made Simple to Share
          </h1>
          <p className="mt-5 text-base leading-relaxed text-lavender-soft/80">
            Secret Santa turns a simple holiday note into a three-act reveal —
            a sealed letter, a photograph coming together out of midnight air,
            and a warm Christmas celebration — all inside one private link.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <section
                key={pillar.title}
                className="glass-card rounded-3xl p-7"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-champagne-gold/30 bg-champagne-gold/10 text-champagne-gold">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <h2 className="mt-5 font-serif text-xl font-semibold text-snow">
                  {pillar.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-lavender/80">
                  {pillar.text}
                </p>
              </section>
            );
          })}
        </div>

        <section className="glass-card-gold mt-10 rounded-3xl p-7 sm:p-9">
          <h2 className="font-serif text-2xl font-semibold text-snow">
            A Few Helpful Notes
          </h2>
          <p className="mt-2 text-sm text-lavender/75">
            Before you send your surprise, here are a few simple things to keep
            in mind:
          </p>
          <ul className="mt-6 space-y-4">
            {goodToKnow.map((item, idx) => {
              const Icon = item.icon;
              return (
                <li
                  key={idx}
                  className="flex items-start gap-3.5 text-sm leading-relaxed text-lavender-soft/85"
                >
                  <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-lavender/25 bg-white/[0.05] text-christmas-orange">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{item.text}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="mt-14 text-center">
          <LinkButton href="/create" variant="primary" size="lg">
            Create Your Surprise
          </LinkButton>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
