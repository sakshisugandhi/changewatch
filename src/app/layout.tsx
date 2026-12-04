import type { Metadata } from "next";
import { Gaegu, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { AuthSessionProvider } from "@/components/providers/auth-session-provider";
import { SITE_URL } from "@/lib/launch";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
const gaegu = Gaegu({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-gaegu" });
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Sniffly — APIs change. Sniffly notices.",
    template: "%s · Sniffly",
  },
  description:
    "Sniffly watches APIs and web pages, ignores the noise (timestamps, tokens, request IDs) and alerts you the moment something real changes. Join the waitlist.",
  openGraph: {
    title: "Sniffly — APIs change. Sniffly notices.",
    description: "Watch APIs and web pages. Get told only what really changed. Join the waitlist.",
    url: SITE_URL,
    siteName: "Sniffly",
    type: "website",
  },
  twitter: { card: "summary" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${geist.variable} ${geistMono.variable} ${instrument.variable} ${gaegu.variable}`}
    >
      <body className="min-h-full flex flex-col">
        <AuthSessionProvider>{children}</AuthSessionProvider>
      </body>
    </html>
  );
}
