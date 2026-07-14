import { connectDB } from "@/lib/db";
import { Profile } from "@/lib/models/Profile";
import { PnlSnapshot } from "@/lib/models/PnlSnapshot";
import { Wallet } from "@/lib/models/Wallet";
import { LeaderboardTable, type LeaderboardEntry } from "@/components/LeaderboardTable";
import Link from "next/link";
import { Button } from "@/components/ui/button";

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

  // Show all profiles that have at least one attached wallet (including sheet imports)
  let entries: LeaderboardEntry[] = profiles
    .filter((p) => (walletCountMap.get(p._id.toString()) ?? 0) > 0)
    .map((profile) => {
      const snap = snapshotMap.get(profile._id.toString());
      return {
        rank: 0,
        username: profile.username,
        displayName: profile.displayName,
        avatarUrl: profile.avatarUrl,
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
    { key: "pnl", label: "Total PnL" },
    { key: "winrate", label: "Win Rate" },
    { key: "sniped", label: "Most Sniped" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-rh-lime">Leaderboard</h1>
          <p className="text-rh-muted mt-1">
            KOL wallets mapped from X profiles — ranked by on-chain performance
          </p>
        </div>
        <div className="flex gap-2">
          {sortOptions.map((opt) => (
            <Link key={opt.key} href={`/leaderboard?sort=${opt.key}`}>
              <Button variant={sort === opt.key ? "default" : "outline"} size="sm">
                {opt.label}
              </Button>
            </Link>
          ))}
        </div>
      </div>

      <LeaderboardTable entries={entries} sortBy={sort} />
    </div>
  );
}
