"use client";

import Link from "next/link";
import { Trophy, TrendingUp } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { AnimatedNumber } from "./AnimatedNumber";
import { cn } from "@/lib/utils";
import type { TopKol } from "@/lib/topKols";

interface TopKolTickerProps {
  kols: TopKol[];
}

function Medal({ rank }: { rank: number }) {
  return (
    <span
      className={cn(
        "hl-mono inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-[10px] font-bold",
        rank === 1 && "hl-ticker-glow-gold bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/40",
        rank === 2 && "bg-white/10 text-zinc-200 ring-1 ring-white/25",
        rank === 3 && "bg-orange-400/15 text-orange-300 ring-1 ring-orange-400/35"
      )}
    >
      #{rank}
    </span>
  );
}

function TickerItem({ kol, delayMs }: { kol: TopKol; delayMs: number }) {
  return (
    <Link
      href={`/${kol.username}`}
      className="hl-ticker-chip group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-2 py-1 transition-all duration-300 active:scale-95 sm:gap-2.5 sm:px-3 sm:py-1.5 sm:hover:z-[1] sm:hover:scale-105 sm:hover:border-rh-lime/45 sm:hover:bg-white/[0.12] sm:hover:shadow-[0_0_20px_rgba(3,247,72,0.15)]"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <Medal rank={kol.rank} />
      <Avatar className="h-5 w-5 ring-1 ring-white/15 sm:h-6 sm:w-6 sm:transition-transform sm:duration-300 sm:group-hover:scale-110 sm:group-hover:ring-rh-lime/40">
        <AvatarImage src={kol.avatarUrl} alt={kol.displayName} />
        <AvatarFallback className="text-[9px] sm:text-[10px]">
          {kol.displayName?.[0] ?? "K"}
        </AvatarFallback>
      </Avatar>
      <span className="max-w-[5.5rem] truncate text-[11px] font-semibold text-white sm:max-w-none sm:text-[12px] sm:group-hover:text-rh-lime">
        @{kol.username}
      </span>
      <span
        className={cn(
          "hl-mono inline-flex items-center gap-0.5 text-[11px] font-bold sm:gap-1 sm:text-[12px]",
          kol.totalPnlUsd >= 0 ? "text-rh-lime" : "text-red-400"
        )}
      >
        {kol.totalPnlUsd >= 0 && (
          <TrendingUp className="hidden h-3 w-3 opacity-80 sm:inline" aria-hidden />
        )}
        <AnimatedNumber
          value={kol.totalPnlUsd}
          format="usd-compact"
          delay={delayMs + 120}
          duration={1100}
          inView={false}
        />
      </span>
    </Link>
  );
}

function Separator() {
  return (
    <span
      className="hl-ticker-dot mx-0.5 inline-flex h-1.5 w-1.5 shrink-0 rounded-full bg-rh-lime/50"
      aria-hidden
    />
  );
}

export function TopKolTicker({ kols }: TopKolTickerProps) {
  if (kols.length === 0) return null;

  const sequence = kols.flatMap((kol, i) => [
    { type: "kol" as const, kol, key: `${kol.username}-${i}` },
    { type: "sep" as const, key: `sep-${i}` },
  ]);
  const track = [...sequence, ...sequence, ...sequence, ...sequence];

  return (
    <div className="hl-ticker-bar relative overflow-hidden border-t border-white/10 bg-[#070807]">
      <div className="hl-ticker-sheen pointer-events-none absolute inset-0" aria-hidden />
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-[#070807] to-transparent sm:w-16" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-[#070807] to-transparent sm:w-16" />

      <div className="relative flex items-center gap-2 px-2 py-1.5 sm:gap-3 sm:px-4 sm:py-2">
        <div className="hl-ticker-badge z-20 flex shrink-0 items-center gap-1 rounded-full border border-rh-lime/30 bg-rh-lime/10 px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-rh-lime sm:gap-1.5 sm:px-2.5 sm:text-[10px]">
          <Trophy className="hl-ticker-trophy h-3 w-3" />
          <span className="hidden sm:inline">Top 3</span>
        </div>

        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div className="hl-marquee-ltr flex w-max items-center gap-2 pr-2 sm:gap-3 sm:pr-3">
            {track.map((item, i) =>
              item.type === "sep" ? (
                <Separator key={`${item.key}-${i}`} />
              ) : (
                <TickerItem
                  key={`${item.key}-${i}`}
                  kol={item.kol}
                  delayMs={(item.kol.rank - 1) * 90}
                />
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
