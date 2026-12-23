import Link from "next/link";
import { BrandMark } from "@/components/ui/SiteHeader";

const DEVELOPER_NAME = "Eswar";
const DEVELOPER_URL = "https://eswarb.vercel.app/";

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-lavender/10 bg-abyss/60 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 focus-visible:rounded-full"
        >
          <BrandMark />
          <span className="font-serif text-base font-semibold tracking-wide text-snow">
            Secret Santa
          </span>
        </Link>

        <p className="text-xs tracking-wide text-lavender/75 sm:text-sm">
          Designed &amp; Developed by{" "}
          <a
            href={DEVELOPER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-champagne-gold underline underline-offset-4 transition-colors hover:text-snow"
          >
            {DEVELOPER_NAME}
          </a>
        </p>
      </div>
    </footer>
  );
}
