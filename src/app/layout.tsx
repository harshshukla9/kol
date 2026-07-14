import type { Metadata, Viewport } from "next";
import { Young_Serif, IBM_Plex_Mono } from "next/font/google";
import { Providers } from "@/providers/providers";
import { Header } from "@/components/Header";
import { TopKolTickerLoader } from "@/components/TopKolTickerLoader";
import { ReferralCapture } from "@/components/ReferralCapture";
import { Suspense } from "react";
import "./globals.css";

/** Brand / display headings */
const youngSerif = Young_Serif({
  variable: "--font-hl-serif",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

/** Tables, addresses, banner, inputs */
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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#0a0c0a",
};

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: "HoodKolScan | KOL Wallet Intelligence on Robinhood Chain",
    template: "%s | HoodKolScan",
  },
  description:
    "HoodKolScan maps KOL X profiles to on-chain wallets on Robinhood Chain. Track verified PnL, memecoin positions, sniped tokens, and referrals.",
  applicationName: "HoodKolScan",
  keywords: ["HoodKolScan", "Robinhood Chain", "KOL", "PnL", "wallet tracker"],
  authors: [{ name: "HoodKolScan" }],
  creator: "HoodKolScan",
  publisher: "HoodKolScan",
  openGraph: {
    title: "HoodKolScan",
    description:
      "KOL wallet intelligence on Robinhood Chain — PnL, positions, snipes, and referrals.",
    type: "website",
    siteName: "HoodKolScan",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "HoodKolScan",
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
          ["--font-hl-sans" as string]:
            "'Helvetica Neue', Helvetica, Arial, sans-serif",
        }}
      >
        <Providers>
          <Suspense fallback={null}>
            <ReferralCapture />
          </Suspense>
          <Header>
            <Suspense
              fallback={
                <div className="h-10 border-t border-white/10 bg-[#070807]" aria-hidden />
              }
            >
              <TopKolTickerLoader />
            </Suspense>
          </Header>
          <main className="mx-auto max-w-7xl px-3 py-4 pb-[max(3rem,env(safe-area-inset-bottom))] sm:px-4 sm:py-8 sm:pb-12">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
