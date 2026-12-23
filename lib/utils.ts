import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatShortDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function buildWhatsAppShareUrl(shareUrl: string, recipientName?: string): string {
  const greeting = recipientName
    ? `Hey ${recipientName}! Someone has a Christmas surprise waiting for you!`
    : `Someone has a Christmas surprise waiting for you!`;
  const text = `${greeting} 🎅🎄\n\nOpen your magical surprise here:\n${shareUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function getEndOfDayIso(dateStr: string): string | null {
  if (!dateStr) return null;
  const parsed = new Date(`${dateStr}T23:59:59.999Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}
