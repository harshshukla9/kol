import type { Metadata } from "next";
import { Young_Serif, IBM_Plex_Mono } from "next/font/google";
import { Providers } from "@/providers/providers";
import { Header } from "@/components/Header";
import { ReferralCapture } from "@/components/ReferralCapture";
import { Suspense } from "react";
import "./globals.css";

/** Brand / display headings — matches hoodlens.io */
const youngSerif = Young_Serif({
  variable: "--font-hl-serif",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

/** Tables, addresses, banner, inputs — matches hoodlens.io */
const plexMono = IBM_Plex_Mono({
  variable: "--font-hl-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

function getSiteUrl(): URL {
  try {
    return new URL(
      process.env.NEXTAUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
    );
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: "Hood Lens | KOL Wallet Intelligence on Robinhood Chain",
    template: "%s | Hood Lens",
  },
  description:
    "Hood Lens maps KOL X profiles to on-chain wallets on Robinhood Chain. Track verified PnL, memecoin positions, sniped tokens, and referrals.",
  applicationName: "Hood Lens",
  keywords: ["Hood Lens", "hoodlens.io", "Robinhood Chain", "KOL", "PnL"],
  authors: [{ name: "Hood Lens" }],
  creator: "Hood Lens",
  publisher: "Hood Lens",
  openGraph: {
    title: "Hood Lens",
    description:
      "KOL wallet intelligence on Robinhood Chain — PnL, positions, snipes, and referrals.",
    type: "website",
    siteName: "Hood Lens",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hood Lens",
    description:
      "KOL wallet intelligence on Robinhood Chain — PnL, positions, snipes, and referrals.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${youngSerif.variable} ${plexMono.variable} antialiased rh-gradient`}
        style={{
          // Exact hoodlens.io UI stack
          ["--font-hl-sans" as string]:
            "'Helvetica Neue', Helvetica, Arial, sans-serif",
        }}
      >
        <Providers>
          <Suspense fallback={null}>
            <ReferralCapture />
          </Suspense>
          <Header />
          <main className="mx-auto max-w-7xl px-3 py-6 pb-12 sm:px-4 sm:py-8">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
