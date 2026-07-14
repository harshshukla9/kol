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
      <div className="rounded-2xl border border-dashed border-hl-border bg-white px-6 py-10 text-center">
        <Crosshair className="mx-auto mb-3 h-8 w-8 text-neutral-300" />
        <p className="font-medium">No sniped tokens yet</p>
        <p className="mt-1 text-sm text-rh-muted">Early buys will show up here after sync.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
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
            className="interactive-card animate-fade-up flex flex-col gap-3 rounded-2xl border border-hl-border bg-rh-card p-4 sm:flex-row sm:items-center sm:justify-between"
            style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-600 ring-1 ring-violet-100">
                <Crosshair className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <Link
                  href={`/token/${token.tokenMint}`}
                  className="font-semibold text-rh-dark transition-colors hover:text-hl-green-ink"
                >
                  {token.tokenSymbol}
                </Link>
                <p className="hl-mono mt-0.5 text-[11px] text-rh-muted" title={token.tokenMint}>
                  <Link
                    href={`/token/${token.tokenMint}`}
                    className="transition-colors hover:text-rh-lime"
                  >
                    {truncateAddress(token.tokenMint, 4)}
                  </Link>
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-rh-muted">
                  <span className="inline-flex items-center gap-1">
                    <Timer className="h-3 w-3" />
                    {token.timeToBuySeconds}s after launch
                  </span>
                  <span className="text-neutral-300">·</span>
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
                  token.pnlUsd >= 0 ? "text-emerald-600" : "text-red-600"
                )}
              >
                {token.pnlUsd >= 0 ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                <AnimatedNumber value={token.pnlUsd} format="usd" delay={Math.min(i, 12) * 40} />
                {" ("}
                <AnimatedNumber value={token.pnlPct} format="pct" delay={Math.min(i, 12) * 40 + 50} />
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
              >
                {outcome === "moon" ? `${(token.pnlPct / 100 + 1).toFixed(1)}x` : outcome}
              </Badge>
            </div>
          </div>
        );
      })}
    </div>
  );
}
