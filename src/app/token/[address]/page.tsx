import { notFound } from "next/navigation";
import Link from "next/link";
import { isAddress } from "viem";
import { ArrowLeft, CandlestickChart } from "lucide-react";
import { connectDB } from "@/lib/db";
import { TokenLaunch } from "@/lib/models/TokenLaunch";
import { truncateAddress } from "@/lib/utils";
import {
  CopyAddressButton,
  GeckoTerminalEmbed,
  TokenExplorerLinks,
} from "@/components/GeckoTerminalEmbed";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

interface TokenPageProps {
  params: Promise<{ address: string }>;
}

export async function generateMetadata({ params }: TokenPageProps): Promise<Metadata> {
  const { address } = await params;
  const short = isAddress(address) ? truncateAddress(address, 6) : address;
  return {
    title: `Terminal ${short}`,
    description: `GeckoTerminal chart for ${short} on Robinhood Chain — HoodKolScan.`,
  };
}

export default async function TokenPage({ params }: TokenPageProps) {
  const { address: raw } = await params;
  if (!isAddress(raw)) notFound();

  const address = raw.toLowerCase();

  await connectDB();
  const launch = await TokenLaunch.findOne({ tokenAddress: address }).lean();
  const poolAddress = launch?.poolAddress || launch?.pairAddress || null;

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="hl-panel-dark hl-panel-enter px-5 py-6 sm:px-8 sm:py-8">
        <Link
          href="/launches"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-white/45 transition-colors hover:text-rh-lime"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to launches
        </Link>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-rh-lime/25 bg-rh-lime/10 px-3 py-1 text-xs font-medium text-rh-lime">
              <CandlestickChart className="h-3.5 w-3.5" />
              GeckoTerminal
            </div>
            <h1 className="hl-brand text-[22px] text-white sm:text-[28px]">Token chart</h1>
            <p className="hl-mono text-sm text-rh-lime sm:text-base" title={address}>
              {truncateAddress(address, 8)}
            </p>
            <p className="max-w-xl text-sm text-white/45">
              Live DEX chart on Robinhood Chain via CoinGecko GeckoTerminal, themed for HoodKolScan.
              {launch?.launchSource ? (
                <>
                  {" "}
                  Source: <span className="text-white/70">{launch.launchSource.toUpperCase()}</span>
                  {launch.launchedAt && (
                    <> · Launched {new Date(launch.launchedAt).toLocaleDateString()}</>
                  )}
                </>
              ) : null}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:items-end">
            <div className="flex flex-wrap gap-2">
              <CopyAddressButton address={address} />
            </div>
            <TokenExplorerLinks tokenAddress={address} poolAddress={poolAddress} />
          </div>
        </div>
      </div>

      <GeckoTerminalEmbed tokenAddress={address} poolAddress={poolAddress} />
    </div>
  );
}
