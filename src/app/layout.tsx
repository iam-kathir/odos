import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Instrument_Serif,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import { ToastProvider } from "@/motion/ToastProvider";
import { GlobalAudioProvider } from "@/context/GlobalAudioContext";
import { GlobalMiniPlayer } from "@/components/GlobalMiniPlayer";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "One Day One Startup (ODOS) | EDC, CIT",
    template: "%s | ODOS — EDC, CIT",
  },
  description:
    "A student startup interview and podcast series by the Entrepreneurship Development Cell (EDC), Coimbatore Institute of Technology.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "One Day One Startup (ODOS) | EDC, CIT",
    description:
      "Bring your idea. Our hosts will question it, test it, and help you sharpen it in an online interview.",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "One Day One Startup (ODOS) | EDC, CIT",
    description:
      "A student startup interview series by the Entrepreneurship Development Cell, Coimbatore Institute of Technology.",
  },
};

export const viewport: Viewport = {
  themeColor: "#101010",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${bricolage.variable} ${instrumentSerif.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-[#101010] text-[#F5F0E8] selection:bg-[#F47735] selection:text-[#101010]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-full focus:bg-[#F47735] focus:text-[#101010] focus:font-semibold focus:text-sm"
        >
          Skip to main content
        </a>
        <ToastProvider>
          <GlobalAudioProvider>
            {children}
            <GlobalMiniPlayer />
          </GlobalAudioProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
