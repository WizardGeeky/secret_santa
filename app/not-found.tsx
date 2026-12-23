import { Snowfall } from "@/components/animations/Snowfall";
import { LinkButton } from "@/components/ui/Button";
import { Gift, Snowflake } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <Snowfall density={30} />
      <div className="glass-card relative z-20 max-w-md rounded-[2rem] p-8 sm:p-10">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full border border-champagne-gold/35 bg-midnight/75 text-champagne-gold">
          <Snowflake className="h-7 w-7" />
        </span>
        <p className="mt-5 text-xs uppercase tracking-[0.24em] text-champagne-gold">
          Page Not Found
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-snow">
          Lost in the Snowfall
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-lavender/80">
          We couldn&apos;t find the page you were looking for. Head back home or
          craft a new Secret Santa surprise.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <LinkButton href="/" variant="secondary" size="md">
            Home
          </LinkButton>
          <LinkButton href="/create" variant="primary" size="md">
            <Gift className="h-4 w-4" aria-hidden="true" />
            <span>Create Surprise</span>
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
