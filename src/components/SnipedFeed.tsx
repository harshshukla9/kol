import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "./ui/badge";
import { AnimatedNumber } from "./AnimatedNumber";
import { cn, truncateAddress } from "@/lib/utils";
import { Crosshair, Rocket, Timer, TrendingDown, TrendingUp } from "lucide-react";

interface SnipedToken {
  id: string;
  tokenSymbol: string;
  tokenMint: string;
  timeToBuySeconds: number;
  pnlUsd: number;
  pnlPct: number;
  firstBuyAt: Date;
  tokenLaunchAt?: Date;
}

interface SnipedFeedProps {
  tokens: SnipedToken[];
}

export function SnipedFeed({ tokens }: SnipedFeedProps) {
  if (tokens.length === 0) {
    return (
      <div className="hl-panel-dark px-6 py-10 text-center">
        <Crosshair className="mx-auto mb-3 h-8 w-8 text-white/30" />
        <p className="font-medium text-white">No sniped tokens yet</p>
        <p className="mt-1 text-sm text-white/45">Early buys will show up here after sync.</p>
      </div>
    );
  }

  return (
    <div className="hl-panel-dark space-y-0 overflow-hidden p-0">
      <div className="space-y-0 divide-y divide-white/[0.06]">
        {tokens.map((token, i) => {
          const outcome =
            token.pnlPct >= 100
              ? "moon"
              : token.pnlPct <= -80
                ? "rug"
                : token.pnlUsd >= 0
                  ? "profit"
                  : "loss";

          return (
            <div
              key={token.id}
              className="animate-fade-up flex flex-col gap-3 p-4 transition-colors hover:bg-white/[0.04] sm:flex-row sm:items-center sm:justify-between"
              style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-violet-400/15 text-violet-200 ring-1 ring-violet-400/30">
                  <Crosshair className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <Link
                    href={`/token/${token.tokenMint}`}
                    className="font-semibold text-white transition-colors hover:text-rh-lime"
                  >
                    {token.tokenSymbol}
                  </Link>
                  <p className="hl-mono mt-0.5 text-[11px] text-white/40" title={token.tokenMint}>
                    <Link
                      href={`/token/${token.tokenMint}`}
                      className="transition-colors hover:text-rh-lime"
                    >
                      {truncateAddress(token.tokenMint, 4)}
                    </Link>
                  </p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/45">
                    <span className="inline-flex items-center gap-1">
                      <Timer className="h-3 w-3" />
                      {token.timeToBuySeconds}s after launch
                    </span>
                    <span className="text-white/20">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Rocket className="h-3 w-3" />
                      {formatDistanceToNow(token.firstBuyAt, { addSuffix: true })}
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-center">
                <p
                  className={cn(
                    "inline-flex items-center gap-1 font-semibold",
                    token.pnlUsd >= 0 ? "text-rh-lime" : "text-red-400"
                  )}
                >
                  {token.pnlUsd >= 0 ? (
                    <TrendingUp className="h-3.5 w-3.5" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5" />
                  )}
                  <AnimatedNumber value={token.pnlUsd} format="usd" delay={Math.min(i, 12) * 40} />
                  {" ("}
                  <AnimatedNumber
                    value={token.pnlPct}
                    format="pct"
                    delay={Math.min(i, 12) * 40 + 50}
                  />
                  {")"}
                </p>
                <Badge
                  variant={
                    outcome === "moon"
                      ? "verified"
                      : outcome === "rug"
                        ? "destructive"
                        : outcome === "profit"
                          ? "default"
                          : "pasted"
                  }
                  className={cn(
                    outcome === "moon" && "border-emerald-400/30 bg-emerald-400/15 text-emerald-300",
                    outcome === "rug" && "border-rose-400/30 bg-rose-400/15 text-rose-300",
                    outcome === "profit" && "border-rh-lime/30 bg-rh-lime/15 text-rh-lime",
                    outcome === "loss" && "border-amber-400/30 bg-amber-400/15 text-amber-200"
                  )}
                >
                  {outcome === "moon" ? `${(token.pnlPct / 100 + 1).toFixed(1)}x` : outcome}
                </Badge>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
