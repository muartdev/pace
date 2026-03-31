import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SiteAuthProvider } from "@/components/site-auth";
import { SitePreferencesProvider } from "@/components/site-preferences";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pace",
  description:
    "A discipline system for people who want calmer plans, clearer days, and sharper nightly reviews.",
  openGraph: {
    title: "Pace",
    description:
      "A minimalist product site for a discipline-first daily planning app.",
    siteName: "Pace",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Pace",
    description:
      "Plan less, follow through better, and reset tomorrow with clarity."
  }
};

export const viewport: Viewport = {
  themeColor: "#f4efe6"
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <SitePreferencesProvider>
          <SiteAuthProvider>{children}</SiteAuthProvider>
        </SitePreferencesProvider>
      </body>
    </html>
  );
}
