import { formatDistanceToNow } from "date-fns";
import { Badge } from "./ui/badge";
import { formatPct, formatUsd } from "@/lib/utils";
import { Zap } from "lucide-react";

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
      <div className="rounded-2xl border border-rh-olive/20 bg-rh-card p-8 text-center text-rh-muted">
        <Zap className="mx-auto mb-3 h-8 w-8 text-rh-olive/50" />
        No sniped tokens yet
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tokens.map((token) => {
        const outcome =
          token.pnlPct >= 100 ? "moon" : token.pnlPct <= -80 ? "rug" : token.pnlUsd >= 0 ? "profit" : "loss";

        return (
          <div
            key={token.id}
            className="flex items-center justify-between rounded-xl border border-rh-olive/20 bg-rh-card p-4"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-500/20">
                <Zap className="h-5 w-5 text-purple-400" />
              </div>
              <div>
                <p className="font-semibold text-rh-lime">{token.tokenSymbol}</p>
                <p className="text-xs text-rh-muted">
                  Bought {token.timeToBuySeconds}s after launch ·{" "}
                  {formatDistanceToNow(token.firstBuyAt, { addSuffix: true })}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className={token.pnlUsd >= 0 ? "text-emerald-400" : "text-red-400"}>
                {formatUsd(token.pnlUsd)} ({formatPct(token.pnlPct)})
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
                {outcome === "moon"
                  ? `${(token.pnlPct / 100 + 1).toFixed(1)}x`
                  : outcome}
              </Badge>
            </div>
          </div>
        );
      })}
    </div>
  );
}
