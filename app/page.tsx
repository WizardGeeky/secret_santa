import { Snowfall } from "@/components/animations/Snowfall";
import { SantaSleighScroll } from "@/components/animations/SantaSleighScroll";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { MagicShowcase } from "@/components/landing/MagicShowcase";
import { LinkButton } from "@/components/ui/Button";
import { Gift, ShieldCheck } from "lucide-react";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL &&
  /^https?:\/\//i.test(process.env.NEXT_PUBLIC_SITE_URL.trim())
    ? process.env.NEXT_PUBLIC_SITE_URL.trim().replace(/\/+$/, "")
    : "https://secret-santa.vercel.app";

const FAQS = [
  {
    q: "How does this online Secret Santa surprise work?",
    a: "Choose a recipient and Secret Santa name, write a heartfelt message on cream stationery, upload a photograph, customize your final Christmas wishes, and share the generated encrypted link via WhatsApp, QR code, or copy-paste.",
  },
  {
    q: "Do my friends or coworkers need to sign up or install an app?",
    a: "No. Secret Santa works right in any phone or computer browser — nothing to sign up for or download.",
  },
  {
    q: "What makes the photo reveal animation special?",
    a: "When your recipient opens the wax-sealed crimson envelope and reads your handwritten letter, your real uploaded photograph breaks apart into shimmering square fragments and reassembles piece by piece with golden sparkles and confetti.",
  },
  {
    q: "Are my Secret Santa note and photograph kept private?",
    a: "Yes. Only people who receive your private link can open the surprise, and personal surprise links are never listed on search engines.",
  },
  {
    q: "Can I share my Secret Santa link on WhatsApp or print a QR code?",
    a: "Yes. After creating your surprise, you get one-tap WhatsApp sharing, native mobile sharing, a copyable link, and a downloadable QR code you can tuck inside a physical Christmas card or gift box.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "Secret Santa — A Magical Christmas Surprise",
      url: SITE_URL,
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Any",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      description:
        "Create personalized Secret Santa Christmas surprises online with handwritten letters, encrypted shareable links, QR codes, and a cinematic photo reconstruction reveal.",
      author: {
        "@type": "Person",
        name: "Eswar",
        url: "https://eswarb.vercel.app/",
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ],
};

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Snowfall density={32} />
      <SantaSleighScroll />
      <SiteHeader />

      <main className="relative z-20 flex-1">
        <Hero />
        <HowItWorks />
        <MagicShowcase />

        {/* Clean SEO-friendly FAQ section */}
        <section
          aria-labelledby="faq-heading"
          className="mx-auto max-w-4xl px-4 pb-20 sm:px-6 lg:px-8"
        >
          <div className="text-center">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-champagne-gold">
              Good to Know
            </p>
            <h2
              id="faq-heading"
              className="mt-3 font-serif text-3xl font-semibold text-snow sm:text-4xl"
            >
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="glass-card group rounded-2xl px-6 py-4 transition-colors open:border-champagne-gold/30"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-base font-medium text-snow sm:text-lg">
                  <span>{item.q}</span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-xl font-light text-champagne-gold transition-transform duration-200 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-lavender/80">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Quiet closing invitation */}
        <section className="mx-auto max-w-4xl px-4 pb-24 text-center sm:px-6 lg:px-8">
          <div className="glass-card rounded-[2rem] px-6 py-14 sm:px-12">
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-champagne-gold/35 bg-champagne-gold/10 text-champagne-gold">
              <Gift className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-serif text-3xl font-semibold text-snow sm:text-4xl">
              Ready to Hide a Little Magic?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-lavender/80 sm:text-base">
              Write a note they&apos;ll want to keep, upload a photo that means
              something, and send a link that turns opening a message into a
              Christmas moment.
            </p>
            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <LinkButton
                href="/create"
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
              >
                Create Your Surprise
              </LinkButton>
              <LinkButton
                href="/about"
                variant="ghost"
                size="lg"
                className="w-full sm:w-auto"
              >
                <ShieldCheck className="h-4 w-4 text-champagne-gold" aria-hidden="true" />
                <span>How Privacy Works</span>
              </LinkButton>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
