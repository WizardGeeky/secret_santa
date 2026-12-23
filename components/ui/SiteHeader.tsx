"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { LinkButton } from "@/components/ui/Button";

export function BrandMark() {
  return (
    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-champagne-gold/45 bg-midnight/80 shadow-[0_0_20px_-6px_rgba(234,203,131,0.5)]">
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 2.2l1.65 4.2L17.9 8l-4.25 1.6L12 13.8l-1.65-4.2L6.1 8l4.25-1.6L12 2.2z"
          fill="#EACB83"
        />
        <circle cx="12" cy="17.5" r="4.2" stroke="#F47B32" strokeWidth="1.7" />
        <path d="M10.4 13.6h3.2" stroke="#EACB83" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();

  const navLinks = [
    { href: "/#how-it-works", label: "How It Works" },
    { href: "/about", label: "About" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-lavender/10 bg-deep/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group inline-flex min-w-0 items-center gap-2 focus-visible:rounded-full sm:gap-2.5"
        >
          <BrandMark />
          <div className="flex min-w-0 flex-col leading-none">
            <span className="truncate font-serif text-base font-semibold tracking-wide text-snow group-hover:text-champagne-gold transition-colors sm:text-lg">
              Secret Santa
            </span>
            <span className="hidden text-[10px] uppercase tracking-[0.22em] text-lavender/70 min-[380px]:block">
              Christmas 2026
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 sm:flex"
        >
          {navLinks.map((item) => {
            const active =
              item.href === "/about" && pathname === "/about";
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm transition-colors",
                  active
                    ? "bg-white/10 text-champagne-gold"
                    : "text-lavender/80 hover:bg-white/[0.06] hover:text-snow"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href="/about"
            className="rounded-full px-2.5 py-2 text-xs font-medium text-lavender/80 hover:text-snow sm:hidden"
          >
            About
          </Link>
          <LinkButton
            href="/create"
            variant="primary"
            size="sm"
            className="px-3 py-2 text-xs sm:px-4 sm:text-sm"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="min-[390px]:hidden">Create</span>
            <span className="hidden min-[390px]:inline">Create Surprise</span>
          </LinkButton>
        </div>
      </div>
    </header>
  );
}
