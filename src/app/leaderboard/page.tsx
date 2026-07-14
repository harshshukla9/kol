import { connectDB } from "@/lib/db";
import { Profile } from "@/lib/models/Profile";
import { PnlSnapshot } from "@/lib/models/PnlSnapshot";
import { Wallet } from "@/lib/models/Wallet";
import { LeaderboardTable, type LeaderboardEntry } from "@/components/LeaderboardTable";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { resolveTwitterAvatarUrl } from "@/lib/twitterAvatar";
import { Trophy, Users, TrendingUp, Zap, X } from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Leaderboard",
  description:
    "HoodKolScan KOL leaderboard — ranked by on-chain PnL, win rate, and snipes on Robinhood Chain.",
};

interface LeaderboardPageProps {
  searchParams: Promise<{ sort?: string }>;
}

export default async function LeaderboardPage({ searchParams }: LeaderboardPageProps) {
  const { sort = "pnl" } = await searchParams;
  await connectDB();

  const profiles = await Profile.find().lean();
  const snapshots = await PnlSnapshot.find().lean();
  const snapshotMap = new Map(snapshots.map((s) => [s.profileId.toString(), s]));

  const walletCounts = await Wallet.aggregate([
    { $match: { verification: { $ne: "pending" } } },
    { $group: { _id: "$profileId", count: { $sum: 1 } } },
  ]);
  const walletCountMap = new Map(walletCounts.map((w) => [w._id.toString(), w.count]));

  let entries: LeaderboardEntry[] = profiles
    .filter((p) => (walletCountMap.get(p._id.toString()) ?? 0) > 0)
    .map((profile) => {
      const snap = snapshotMap.get(profile._id.toString());
      return {
        rank: 0,
        username: profile.username,
        displayName: profile.displayName,
        avatarUrl: resolveTwitterAvatarUrl(profile.username, profile.avatarUrl),
        totalPnlUsd: (snap?.totalRealizedPnlUsd ?? 0) + (snap?.totalUnrealizedPnlUsd ?? 0),
        winRatePct: snap?.winRatePct ?? 0,
        snipedCount: snap?.snipedCount ?? 0,
        tokensTraded: snap?.tokensTraded ?? 0,
        walletCount: walletCountMap.get(profile._id.toString()) ?? 0,
      };
    });

  entries.sort((a, b) => {
    switch (sort) {
      case "winrate":
        return b.winRatePct - a.winRatePct;
      case "sniped":
        return b.snipedCount - a.snipedCount;
      default:
        return b.totalPnlUsd - a.totalPnlUsd;
    }
  });

  entries = entries.map((e, i) => ({ ...e, rank: i + 1 }));

  const sortOptions = [
    { key: "pnl", label: "PnL", fullLabel: "Total PnL", icon: TrendingUp },
    { key: "winrate", label: "Win %", fullLabel: "Win Rate", icon: Trophy },
    { key: "sniped", label: "Sniped", fullLabel: "Most Sniped", icon: Zap },
  ] as const;

  const totalPnl = entries.reduce((sum, e) => sum + e.totalPnlUsd, 0);
  const totalSnipes = entries.reduce((sum, e) => sum + e.snipedCount, 0);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="hl-panel-dark hl-panel-enter px-4 py-5 sm:px-8 sm:py-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between sm:gap-6">
          <div className="space-y-2.5">
            <div className="animate-soft-pulse inline-flex items-center gap-2 rounded-full border border-rh-lime/25 bg-rh-lime/10 px-3 py-1 text-xs font-medium text-rh-lime">
              <Trophy className="h-3.5 w-3.5" />
              Live rankings
            </div>
            <h1 className="hl-brand animate-fade-up text-[22px] text-white sm:text-[28px]">
              Leaderboard
            </h1>
            <p
              className="animate-fade-up max-w-xl text-sm text-white/55 sm:text-[15px]"
              style={{ animationDelay: "60ms" }}
            >
              Ranked by on-chain performance. Tap a name for their dashboard, or{" "}
              <X className="inline h-3.5 w-3.5 translate-y-0.5" strokeWidth={2.5} /> for their X
              profile.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
            <div
              className="hl-stat min-w-0 rounded-xl border border-white/10 bg-white/5 px-2 py-2 sm:px-4 sm:py-2.5"
              style={{ animationDelay: "80ms" }}
            >
              <div className="flex items-center gap-1 text-[10px] text-white/45 sm:text-xs">
                <Users className="h-3 w-3 shrink-0" />{" "}
                <span className="truncate">KOLs</span>
              </div>
              <p className="mt-1 hl-mono text-base font-semibold text-white sm:text-xl">
                <AnimatedNumber value={entries.length} format="int" delay={100} />
              </p>
            </div>
            <div
              className="hl-stat min-w-0 rounded-xl border border-white/10 bg-white/5 px-2 py-2 sm:px-4 sm:py-2.5"
              style={{ animationDelay: "140ms" }}
            >
              <div className="flex items-center gap-1 text-[10px] text-white/45 sm:text-xs">
                <TrendingUp className="h-3 w-3 shrink-0" />{" "}
                <span className="truncate">PnL</span>
              </div>
              <p
                className={cn(
                  "mt-1 hl-mono truncate text-base font-semibold sm:text-xl",
                  totalPnl >= 0 ? "text-rh-lime" : "text-red-400"
                )}
              >
                <AnimatedNumber
                  value={totalPnl}
                  format="usd-compact"
                  delay={160}
                  duration={1100}
                />
              </p>
            </div>
            <div
              className="hl-stat min-w-0 rounded-xl border border-white/10 bg-white/5 px-2 py-2 sm:px-4 sm:py-2.5"
              style={{ animationDelay: "200ms" }}
            >
              <div className="flex items-center gap-1 text-[10px] text-white/45 sm:text-xs">
                <Zap className="h-3 w-3 shrink-0" />{" "}
                <span className="truncate">Snipes</span>
              </div>
              <p className="mt-1 hl-mono text-base font-semibold text-white sm:text-xl">
                <AnimatedNumber value={totalSnipes} format="int" delay={220} />
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="hl-mono text-[11px] text-white/45">Sort by</p>
          <div
            className="flex w-full gap-1 rounded-full border border-white/10 bg-white/5 p-1 sm:w-auto"
            role="tablist"
          >
            {sortOptions.map((opt) => {
              const active = sort === opt.key;
              return (
                <Link
                  key={opt.key}
                  href={`/leaderboard?sort=${opt.key}`}
                  role="tab"
                  aria-selected={active}
                  className={cn(
                    "inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition-all sm:flex-none sm:px-4 sm:text-sm",
                    active
                      ? "bg-rh-lime text-rh-dark"
                      : "text-white/55 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <opt.icon className="h-3.5 w-3.5" />
                  <span className="sm:hidden">{opt.label}</span>
                  <span className="hidden sm:inline">{opt.fullLabel}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <LeaderboardTable entries={entries} sortBy={sort} />
    </div>
  );
}
