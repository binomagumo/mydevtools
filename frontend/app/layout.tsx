import type { Metadata } from "next";
import { AnalyticsConsent } from "@/components/analytics-consent";
import { AppShell } from "@/components/app-shell";
import { homeDescription, homeTitle, siteName, siteUrl } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: homeTitle, template: `%s | ${siteName}` },
  description: homeDescription,
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AppShell>{children}</AppShell>
        <AnalyticsConsent />
      </body>
    </html>
  );
}
