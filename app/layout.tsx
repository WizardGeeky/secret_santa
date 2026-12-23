import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Playfair_Display, Inter, Dancing_Script } from "next/font/google";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { SantaMusicPlayer } from "@/components/ui/SantaMusicPlayer";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  variable: "--font-dancing-script",
  weight: ["500", "600", "700"],
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL &&
  /^https?:\/\//i.test(process.env.NEXT_PUBLIC_SITE_URL.trim())
    ? process.env.NEXT_PUBLIC_SITE_URL.trim().replace(/\/+$/, "")
    : "https://secret-santa.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Secret Santa",
  title: {
    default:
      "Secret Santa — Create a Magical Online Christmas Surprise & Photo Reveal",
    template: "%s | Secret Santa",
  },
  description:
    "Send a free personalized Secret Santa surprise online. Write a handwritten Christmas letter, upload a photo, share a private encrypted link on WhatsApp or QR code, and watch a magical photo reconstruction reveal.",
  keywords: [
    "Secret Santa",
    "Secret Santa online",
    "Secret Santa surprise link",
    "Christmas surprise website",
    "virtual Secret Santa gift",
    "online Christmas letter",
    "handwritten Christmas note",
    "Secret Santa reveal animation",
    "photo reveal surprise",
    "Christmas gift ideas 2026",
    "free Secret Santa generator",
    "shareable Christmas card",
  ],
  authors: [{ name: "Eswar", url: "https://eswarb.vercel.app/" }],
  creator: "Eswar",
  publisher: "Secret Santa",
  category: "lifestyle",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Secret Santa",
    title: "Secret Santa — Every Christmas Has a Secret. Let's Reveal Yours.",
    description:
      "Create a magical Christmas surprise for someone special. Write a secret handwritten letter, upload a photograph, and share a private link with an unforgettable photo reveal animation.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Secret Santa — A Magical Online Christmas Surprise",
    description:
      "Write a secret note, upload a photograph, and send an encrypted Christmas surprise link that reveals your photo piece by piece.",
    creator: "Eswar",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#16092b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} ${dancingScript.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-deep text-snow font-sans selection:bg-christmas-orange/35 selection:text-snow">
        <MotionProvider>
          {children}
          <SantaMusicPlayer />
        </MotionProvider>
      </body>
    </html>
  );
}
