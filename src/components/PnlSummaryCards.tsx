"use client";

import { cn, formatUsd } from "@/lib/utils";
import { AnimatedNumber } from "./AnimatedNumber";
import { TrendingUp, TrendingDown, Target, Zap, Coins } from "lucide-react";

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
      format: "usd" as const,
      value: totalPnl,
      sub: `${formatUsd(totalRealizedPnlUsd)} realized · ${formatUsd(totalUnrealizedPnlUsd)} unrealized`,
      icon: isPositive ? TrendingUp : TrendingDown,
      color: isPositive ? "text-emerald-600" : "text-red-600",
      bg: isPositive ? "bg-emerald-500/10" : "bg-red-500/10",
    },
    {
      title: "Win Rate",
      format: "pct" as const,
      value: winRatePct,
      sub: "Closed positions",
      icon: Target,
      color: "text-rh-lime",
      bg: "bg-rh-lime/10",
    },
    {
      title: "Tokens Traded",
      format: "int" as const,
      value: tokensTraded,
      sub: "Unique tokens",
      icon: Coins,
      color: "text-rh-lime",
      bg: "bg-rh-lime/10",
    },
    {
      title: "Sniped",
      format: "int" as const,
      value: snipedCount,
      sub: "Early buys",
      icon: Zap,
      color: "text-violet-600",
      bg: "bg-purple-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {cards.map((card, i) => (
        <div
          key={card.title}
          className="interactive-card animate-fade-up rounded-2xl border border-hl-border bg-rh-card p-4 sm:p-5"
          style={{ animationDelay: `${i * 50}ms` }}
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-medium text-rh-muted sm:text-sm">{card.title}</p>
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg",
                card.bg,
                card.color
              )}
            >
              <card.icon className="h-4 w-4" />
            </div>
          </div>
          <p className={cn("mt-2 text-xl font-bold sm:text-2xl", card.color)}>
            <AnimatedNumber
              value={card.value}
              format={card.format}
              delay={i * 80}
              duration={1000}
            />
          </p>
          <p className="mt-1 line-clamp-2 text-[11px] text-rh-muted sm:text-xs">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
