import { connectDB } from "./db";
import { Profile } from "./models/Profile";
import { PnlSnapshot } from "./models/PnlSnapshot";
import { Wallet } from "./models/Wallet";
import { resolveTwitterAvatarUrl } from "./twitterAvatar";

export interface TopKol {
  rank: number;
  username: string;
  displayName: string;
  avatarUrl: string;
  totalPnlUsd: number;
}

const MOCK_TOP_KOLS: TopKol[] = [
  {
    rank: 1,
    username: "cryptoking_hood",
    displayName: "Crypto King",
    avatarUrl: "",
    totalPnlUsd: 128450.42,
  },
  {
    rank: 2,
    username: "robindegen",
    displayName: "Robin Degen",
    avatarUrl: "",
    totalPnlUsd: 67210.18,
  },
  {
    rank: 3,
    username: "noxasnipe",
    displayName: "Noxa Snipe",
    avatarUrl: "",
    totalPnlUsd: 34102.55,
  },
];

/** Top KOLs by total PnL — pads with mock entries so the banner always has 3. */
export async function getTopKolsByPnl(limit = 3): Promise<TopKol[]> {
  try {
    await connectDB();

    const profiles = await Profile.find().lean();
    const snapshots = await PnlSnapshot.find().lean();
    const snapshotMap = new Map(snapshots.map((s) => [s.profileId.toString(), s]));

    const walletCounts = await Wallet.aggregate([
      { $match: { verification: { $ne: "pending" } } },
      { $group: { _id: "$profileId", count: { $sum: 1 } } },
    ]);
    const walletCountMap = new Map(walletCounts.map((w) => [w._id.toString(), w.count]));

    const real = profiles
      .filter((p) => (walletCountMap.get(p._id.toString()) ?? 0) > 0)
      .map((profile) => {
        const snap = snapshotMap.get(profile._id.toString());
        return {
          rank: 0,
          username: profile.username,
          displayName: profile.displayName,
          avatarUrl: resolveTwitterAvatarUrl(profile.username, profile.avatarUrl),
          totalPnlUsd: (snap?.totalRealizedPnlUsd ?? 0) + (snap?.totalUnrealizedPnlUsd ?? 0),
        };
      })
      .sort((a, b) => b.totalPnlUsd - a.totalPnlUsd)
      .slice(0, limit)
      .map((e, i) => ({ ...e, rank: i + 1 }));

    if (real.length >= limit) return real;

    const names = new Set(real.map((r) => r.username.toLowerCase()));
    const filler = MOCK_TOP_KOLS.filter((m) => !names.has(m.username.toLowerCase())).map(
      (m) => ({
        ...m,
        avatarUrl: resolveTwitterAvatarUrl(m.username, m.avatarUrl),
      })
    );

    return [...real, ...filler]
      .slice(0, limit)
      .map((e, i) => ({ ...e, rank: i + 1 }));
  } catch {
    return MOCK_TOP_KOLS.slice(0, limit).map((m) => ({
      ...m,
      avatarUrl: resolveTwitterAvatarUrl(m.username, m.avatarUrl),
    }));
  }
}
