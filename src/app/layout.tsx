import type { Metadata } from "next";
import "./globals.css";
import { AuthSessionProvider } from "@/components/providers/auth-session-provider";

// NOTE: using next/font/google (Geist) is recommended once you have normal
// network access — it self-hosts the font at build time. Sandboxed here
// without access to fonts.googleapis.com, so falling back to system fonts.

export const metadata: Metadata = {
  title: "ChangeWatch",
  description: "Know the moment anything changes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <AuthSessionProvider>{children}</AuthSessionProvider>
      </body>
    </html>
  );
}

