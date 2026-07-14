"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink } from "lucide-react";
import { truncateAddress, cn } from "@/lib/utils";
import {
  geckoEmbedUrl,
  geckoPoolUrl,
  geckoTokenUrl,
  robinhoodExplorerTokenUrl,
  type GeckoResource,
} from "@/lib/geckoterminal";

interface GeckoTerminalEmbedProps {
  tokenAddress: string;
  /** Prefer pool for richer charts when known */
  poolAddress?: string | null;
  className?: string;
  heightClassName?: string;
}

export function GeckoTerminalEmbed({
  tokenAddress,
  poolAddress,
  className,
  heightClassName = "h-[min(62vh,560px)] min-h-[280px] sm:h-[min(72vh,720px)] sm:min-h-[420px]",
}: GeckoTerminalEmbedProps) {
  const resource: GeckoResource = poolAddress ? "pools" : "tokens";
  const chartAddress = poolAddress ?? tokenAddress;
  const embedSrc = geckoEmbedUrl(chartAddress, resource);
  const openUrl = poolAddress ? geckoPoolUrl(poolAddress) : geckoTokenUrl(tokenAddress);

  return (
    <div className={cn("flex flex-col gap-0", className)}>
      <div
        className={cn(
          "hl-panel-dark overflow-hidden rounded-b-none border-b-0 p-0",
          heightClassName
        )}
      >
        <iframe
          title="GeckoTerminal chart"
          src={embedSrc}
          className="h-full w-full border-0 bg-rh-dark"
          loading="lazy"
          allow="clipboard-write; fullscreen"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-b-2xl border border-t-0 border-white/10 bg-rh-dark px-3 py-2.5 sm:px-4">
        <p className="hl-mono text-[11px] text-white/40">Powered by GeckoTerminal · CoinGecko</p>
        <a
          href={openUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-medium text-rh-lime hover:underline"
        >
          Open full terminal <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}

interface TokenAddressLinkProps {
  address: string;
  chars?: number;
  className?: string;
  showIcon?: boolean;
}

/** Trimmed address linking to in-app GeckoTerminal page */
export function TokenAddressLink({
  address,
  chars = 6,
  className,
  showIcon = true,
}: TokenAddressLinkProps) {
  return (
    <Link
      href={`/token/${address}`}
      className={cn(
        "hl-mono inline-flex items-center gap-1.5 text-sm text-rh-lime transition-colors hover:underline",
        className
      )}
      title={address}
    >
      {truncateAddress(address, chars)}
      {showIcon && <ExternalLink className="h-3.5 w-3.5 opacity-70" />}
    </Link>
  );
}

export function CopyAddressButton({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore */
    }
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-rh-lime" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export function TokenExplorerLinks({
  tokenAddress,
  poolAddress,
}: {
  tokenAddress: string;
  poolAddress?: string | null;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={geckoTokenUrl(tokenAddress)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
      >
        GeckoTerminal <ExternalLink className="h-3.5 w-3.5" />
      </a>
      {poolAddress && (
        <a
          href={geckoPoolUrl(poolAddress)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          Pool <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}
      <a
        href={robinhoodExplorerTokenUrl(tokenAddress)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
      >
        Explorer <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </div>
  );
}
