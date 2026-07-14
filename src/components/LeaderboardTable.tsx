"use client";

import Link from "next/link";
import { useState } from "react";
import {
  X,
  ExternalLink,
  Trophy,
  Medal,
  Wallet,
  Coins,
  Crosshair,
  ChevronRight,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { AnimatedNumber } from "./AnimatedNumber";
import { cn } from "@/lib/utils";

export interface LeaderboardEntry {
  rank: number;
  username: string;
  displayName: string;
  avatarUrl: string;
  totalPnlUsd: number;
  winRatePct: number;
  snipedCount: number;
  tokensTraded: number;
  walletCount: number;
}

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  sortBy: string;
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/40">
        <Trophy className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-zinc-200 ring-1 ring-white/20">
        <Medal className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-orange-400/15 text-orange-300 ring-1 ring-orange-400/30">
        <Medal className="h-3.5 w-3.5" />
      </span>
    );
  }
  return (
    <span className="hl-mono inline-flex h-8 w-8 items-center justify-center text-sm text-white/45">
      {rank}
    </span>
  );
}

function WinRateBar({ value, delay = 0 }: { value: number; delay?: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="flex min-w-[5rem] items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
        <div
          className="win-rate-fill h-full rounded-full bg-rh-lime"
          style={{ width: `${clamped}%`, animationDelay: `${delay}ms` }}
        />
      </div>
      <AnimatedNumber
        value={value}
        format="pct"
        delay={delay}
        duration={800}
        className="hl-mono text-sm text-white/80"
      />
    </div>
  );
}

function KolIdentity({ entry }: { entry: LeaderboardEntry }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar
        className={cn(
          "h-10 w-10 ring-2 ring-transparent transition-all duration-300 group-hover:scale-105 group-hover:ring-rh-lime/40",
          entry.rank <= 3 && "ring-rh-lime/30"
        )}
      >
        <AvatarImage src={entry.avatarUrl} alt={entry.displayName} />
        <AvatarFallback>{entry.displayName?.[0] ?? entry.username[0]}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <Link
            href={`/${entry.username}`}
            className="truncate font-semibold text-white transition-colors group-hover:text-rh-lime"
          >
            @{entry.username}
          </Link>
          <a
            href={`https://x.com/${entry.username}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label={`Open @${entry.username} on X`}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-white/40 transition-all hover:bg-white/10 hover:text-white"
            title="View on X"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2.5} />
          </a>
        </div>
        <p className="truncate text-xs text-white/40">{entry.displayName}</p>
      </div>
    </div>
  );
}

function MobileEntryCard({
  entry,
  sortBy,
  index,
}: {
  entry: LeaderboardEntry;
  sortBy: string;
  index: number;
}) {
  return (
    <div
      className="lb-row group rounded-2xl border border-white/10 bg-white/[0.04] p-4"
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <RankBadge rank={entry.rank} />
          <KolIdentity entry={entry} />
        </div>
        <Link
          href={`/${entry.username}`}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-rh-lime"
          aria-label={`Open ${entry.username}`}
        >
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div
          className={cn(
            "rounded-xl bg-white/5 px-3 py-2",
            sortBy === "pnl" && "ring-1 ring-rh-lime/35"
          )}
        >
          <p className="text-[10px] uppercase tracking-wider text-white/40">PnL</p>
          <p
            className={cn(
              "mt-0.5 hl-mono font-semibold",
              entry.totalPnlUsd >= 0 ? "text-rh-lime" : "text-red-400"
            )}
          >
            <AnimatedNumber
              value={entry.totalPnlUsd}
              format="usd"
              delay={Math.min(index, 12) * 40}
              duration={850}
            />
          </p>
        </div>
        <div
          className={cn(
            "rounded-xl bg-white/5 px-3 py-2",
            sortBy === "winrate" && "ring-1 ring-rh-lime/35"
          )}
        >
          <p className="text-[10px] uppercase tracking-wider text-white/40">Win Rate</p>
          <div className="mt-1">
            <WinRateBar value={entry.winRatePct} delay={Math.min(index, 12) * 40 + 60} />
          </div>
        </div>
        <div
          className={cn(
            "rounded-xl bg-white/5 px-3 py-2",
            sortBy === "sniped" && "ring-1 ring-rh-lime/35"
          )}
        >
          <p className="mb-0.5 flex items-center gap-1 text-[10px] uppercase tracking-wider text-white/40">
            <Crosshair className="h-3 w-3" /> Sniped
          </p>
          <p className="hl-mono font-semibold text-white">
            <AnimatedNumber
              value={entry.snipedCount}
              format="int"
              delay={Math.min(index, 12) * 40 + 80}
            />
          </p>
        </div>
        <div className="rounded-xl bg-white/5 px-3 py-2">
          <p className="mb-0.5 flex items-center gap-1 text-[10px] uppercase tracking-wider text-white/40">
            <Coins className="h-3 w-3" /> / <Wallet className="h-3 w-3" />
          </p>
          <p className="hl-mono font-semibold text-white">
            <AnimatedNumber value={entry.tokensTraded} format="int" delay={Math.min(index, 12) * 40 + 100} />
            {" / "}
            <AnimatedNumber value={entry.walletCount} format="int" delay={Math.min(index, 12) * 40 + 120} />
          </p>
        </div>
      </div>
    </div>
  );
}

export function LeaderboardTable({ entries, sortBy }: LeaderboardTableProps) {
  const [hovered, setHovered] = useState<string | null>(null);

  if (entries.length === 0) {
    return (
      <div className="hl-panel-dark px-6 py-14 text-center sm:px-8 sm:py-16">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rh-lime/15 text-rh-lime">
          <X className="h-5 w-5" strokeWidth={2.5} />
        </div>
        <p className="font-medium text-white">No KOLs on the board yet</p>
        <p className="mt-1 text-sm text-white/45">Sign in with X and attach a wallet to appear here.</p>
      </div>
    );
  }

  const showPodium = entries.length >= 3;
  const top3 = entries.slice(0, 3);
  const tableRows = showPodium ? entries.slice(3) : entries;
  const mobileRows = entries;

  return (
    <div className="space-y-4">
      {showPodium && (
        <div className="grid gap-3 sm:grid-cols-3">
          {top3.map((entry) => {
            const isFirst = entry.rank === 1;
            return (
              <div
                key={entry.username}
                className={cn(
                  "lb-podium group relative overflow-hidden rounded-2xl border border-white/10 bg-rh-dark p-3.5 transition-all duration-300 sm:p-5",
                  "hover:-translate-y-1 hover:border-rh-lime/40 hover:shadow-[0_12px_32px_rgba(3,247,72,0.08)]",
                  isFirst
                    ? "order-first border-rh-lime/40 sm:order-2 sm:-mt-1"
                    : entry.rank === 2
                      ? "sm:order-1"
                      : "sm:order-3"
                )}
                style={{
                  animationDelay:
                    entry.rank === 1 ? "120ms" : entry.rank === 2 ? "40ms" : "200ms",
                }}
              >
                <div className="relative flex flex-col items-center gap-3 text-center">
                  <RankBadge rank={entry.rank} />
                  <Link href={`/${entry.username}`}>
                    <Avatar
                      className={cn(
                        "h-14 w-14 ring-2 transition-transform duration-300 group-hover:scale-105 sm:h-16 sm:w-16",
                        isFirst ? "ring-rh-lime/50" : "ring-white/15"
                      )}
                    >
                      <AvatarImage src={entry.avatarUrl} alt={entry.displayName} />
                      <AvatarFallback>{entry.displayName?.[0] ?? "K"}</AvatarFallback>
                    </Avatar>
                  </Link>
                  <div>
                    <div className="flex items-center justify-center gap-1.5">
                      <Link
                        href={`/${entry.username}`}
                        className="max-w-[10rem] truncate font-semibold text-white transition-colors hover:text-rh-lime sm:max-w-none"
                      >
                        @{entry.username}
                      </Link>
                      <a
                        href={`https://x.com/${entry.username}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open @${entry.username} on X`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-white/40 transition-all hover:bg-white/10 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </a>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-white/40">{entry.displayName}</p>
                  </div>
                  <Link href={`/${entry.username}`} className="block">
                    <p
                      className={cn(
                        "hl-mono font-bold tracking-tight",
                        isFirst
                          ? "text-[1.35rem] leading-tight sm:text-4xl"
                          : "text-[1.2rem] leading-tight sm:text-3xl",
                        entry.totalPnlUsd >= 0 ? "text-rh-lime" : "text-red-400"
                      )}
                    >
                      <AnimatedNumber
                        value={entry.totalPnlUsd}
                        format="usd"
                        delay={entry.rank === 1 ? 180 : entry.rank === 2 ? 100 : 260}
                        duration={1000}
                      />
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-white/55 sm:gap-3 sm:text-base">
                      <span>
                        <AnimatedNumber
                          value={entry.winRatePct}
                          format="pct"
                          delay={entry.rank === 1 ? 220 : entry.rank === 2 ? 140 : 300}
                          duration={900}
                        />{" "}
                        WR
                      </span>
                      <span className="text-white/20">·</span>
                      <span>
                        <AnimatedNumber
                          value={entry.snipedCount}
                          format="int"
                          delay={entry.rank === 1 ? 260 : entry.rank === 2 ? 180 : 340}
                        />{" "}
                        snipes
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="hl-panel-dark hl-panel-enter overflow-hidden p-0" style={{ animationDelay: "180ms" }}>
        <div className="space-y-3 p-3 md:hidden">
          {(showPodium ? mobileRows.slice(3) : mobileRows).map((entry, i) => (
            <MobileEntryCard key={entry.username} entry={entry} sortBy={sortBy} index={i} />
          ))}
          {(showPodium ? mobileRows.slice(3) : mobileRows).length === 0 && (
            <p className="py-8 text-center text-sm text-white/40">Top KOLs shown above.</p>
          )}
        </div>

        {tableRows.length > 0 && (
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full caption-bottom text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                    #
                  </th>
                  <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                    KOL
                  </th>
                  <th
                    className={cn(
                      "h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider",
                      sortBy === "pnl" ? "text-rh-lime" : "text-white/40"
                    )}
                  >
                    Total PnL
                  </th>
                  <th
                    className={cn(
                      "h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider",
                      sortBy === "winrate" ? "text-rh-lime" : "text-white/40"
                    )}
                  >
                    Win Rate
                  </th>
                  <th
                    className={cn(
                      "h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider",
                      sortBy === "sniped" ? "text-rh-lime" : "text-white/40"
                    )}
                  >
                    Sniped
                  </th>
                  <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                    Tokens
                  </th>
                  <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                    Wallets
                  </th>
                  <th className="h-11 px-4 text-right">
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {tableRows.map((entry, i) => {
                  const isHovered = hovered === entry.username;
                  return (
                    <tr
                      key={entry.username}
                      onMouseEnter={() => setHovered(entry.username)}
                      onMouseLeave={() => setHovered(null)}
                      className="lb-row group border-b border-white/[0.06] transition-colors hover:bg-white/[0.04]"
                      style={{ animationDelay: `${Math.min(i, 20) * 30}ms` }}
                    >
                      <td className="px-4 py-3.5">
                        <RankBadge rank={entry.rank} />
                      </td>
                      <td className="px-4 py-3.5">
                        <KolIdentity entry={entry} />
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "hl-mono font-semibold transition-transform duration-200",
                            entry.totalPnlUsd >= 0 ? "text-rh-lime" : "text-red-400",
                            isHovered && "inline-block scale-105"
                          )}
                        >
                          <AnimatedNumber
                            value={entry.totalPnlUsd}
                            format="usd"
                            delay={Math.min(i, 20) * 30}
                            duration={850}
                          />
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <WinRateBar value={entry.winRatePct} delay={Math.min(i, 20) * 30 + 40} />
                      </td>
                      <td className="hl-mono px-4 py-3.5 text-white/80">
                        <AnimatedNumber
                          value={entry.snipedCount}
                          format="int"
                          delay={Math.min(i, 20) * 30 + 60}
                        />
                      </td>
                      <td className="hl-mono px-4 py-3.5 text-white/80">
                        <AnimatedNumber
                          value={entry.tokensTraded}
                          format="int"
                          delay={Math.min(i, 20) * 30 + 80}
                        />
                      </td>
                      <td className="hl-mono px-4 py-3.5 text-white/80">
                        <AnimatedNumber
                          value={entry.walletCount}
                          format="int"
                          delay={Math.min(i, 20) * 30 + 100}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/${entry.username}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/30 opacity-0 transition-all hover:bg-white/10 hover:text-rh-lime group-hover:opacity-100"
                          aria-label={`Open ${entry.username} dashboard`}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
