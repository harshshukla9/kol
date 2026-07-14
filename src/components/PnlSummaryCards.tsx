import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { formatPct, formatUsd } from "@/lib/utils";
import { TrendingUp, TrendingDown, Target, Zap } from "lucide-react";

interface PnlSummaryCardsProps {
  totalRealizedPnlUsd: number;
  totalUnrealizedPnlUsd: number;
  winRatePct: number;
  tokensTraded: number;
  snipedCount: number;
}

export function PnlSummaryCards({
  totalRealizedPnlUsd,
  totalUnrealizedPnlUsd,
  winRatePct,
  tokensTraded,
  snipedCount,
}: PnlSummaryCardsProps) {
  const totalPnl = totalRealizedPnlUsd + totalUnrealizedPnlUsd;
  const isPositive = totalPnl >= 0;

  const cards = [
    {
      title: "Total PnL",
      value: formatUsd(totalPnl),
      sub: `${formatUsd(totalRealizedPnlUsd)} realized · ${formatUsd(totalUnrealizedPnlUsd)} unrealized`,
      icon: isPositive ? TrendingUp : TrendingDown,
      color: isPositive ? "text-emerald-400" : "text-red-400",
    },
    {
      title: "Win Rate",
      value: formatPct(winRatePct),
      sub: "Closed positions",
      icon: Target,
      color: "text-rh-lime",
    },
    {
      title: "Tokens Traded",
      value: tokensTraded.toString(),
      sub: "Unique tokens",
      icon: TrendingUp,
      color: "text-rh-lime",
    },
    {
      title: "Sniped",
      value: snipedCount.toString(),
      sub: "Early buys",
      icon: Zap,
      color: "text-purple-400",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-rh-muted">{card.title}</CardTitle>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
            <p className="mt-1 text-xs text-rh-muted">{card.sub}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
