import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Profile } from "@/lib/models/Profile";
import { Wallet } from "@/lib/models/Wallet";
import { Position } from "@/lib/models/Position";
import { PnlSnapshot } from "@/lib/models/PnlSnapshot";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PnlSummaryCards } from "@/components/PnlSummaryCards";
import { PositionsTable } from "@/components/PositionsTable";
import { SnipedFeed } from "@/components/SnipedFeed";
import { PnlChart } from "@/components/PnlChart";
import { WalletManager } from "@/components/WalletManager";
import { getCurrentTokenPriceUsd } from "@/lib/chain/priceFeed";
import type { Address } from "viem";

interface ProfilePageProps {
  params: Promise<{ username: string }>;
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { username } = await params;
  await connectDB();

  const profile = await Profile.findOne({ username: username.toLowerCase() }).lean();
  if (!profile) notFound();

  const session = await auth();
  const isOwner = session?.user?.profileId === profile._id.toString();

  const wallets = await Wallet.find({
    profileId: profile._id,
    verification: { $ne: "pending" },
  }).lean();

  const pendingWallets = isOwner
    ? await Wallet.find({ profileId: profile._id, verification: "pending" }).lean()
    : [];

  const walletIds = wallets.map((w) => w._id);
  const positions = await Position.find({ walletId: { $in: walletIds } }).lean();

  const snapshot = await PnlSnapshot.findOne({ profileId: profile._id }).lean();

  const positionRows = await Promise.all(
    positions.map(async (pos) => {
      const currentPrice = await getCurrentTokenPriceUsd(pos.tokenMint as Address);
      const totalPnl = pos.realizedPnlUsd + pos.unrealizedPnlUsd;
      const costBasis = pos.avgEntryPrice * pos.currentBalance;
      const pnlPct = costBasis > 0 ? (pos.unrealizedPnlUsd / costBasis) * 100 : 0;

      return {
        id: pos._id.toString(),
        tokenSymbol: pos.tokenSymbol,
        tokenMint: pos.tokenMint,
        avgEntryPrice: pos.avgEntryPrice,
        currentPrice,
        pnlUsd: totalPnl,
        pnlPct,
        holdingSize: pos.currentBalance,
        status: pos.status as "open" | "closed",
        isSniped: pos.isSniped,
      };
    })
  );

  const snipedTokens = positions
    .filter((p) => p.isSniped)
    .map((pos) => {
      const timeToBuySeconds = pos.tokenLaunchAt
        ? Math.round((pos.firstBuyAt.getTime() - pos.tokenLaunchAt.getTime()) / 1000)
        : 0;
      const costBasis = pos.avgEntryPrice * pos.currentBalance;
      const pnlPct = costBasis > 0 ? (pos.unrealizedPnlUsd / costBasis) * 100 : pos.realizedPnlUsd > 0 ? 100 : -100;

      return {
        id: pos._id.toString(),
        tokenSymbol: pos.tokenSymbol,
        tokenMint: pos.tokenMint,
        timeToBuySeconds,
        pnlUsd: pos.realizedPnlUsd + pos.unrealizedPnlUsd,
        pnlPct,
        firstBuyAt: pos.firstBuyAt,
        tokenLaunchAt: pos.tokenLaunchAt,
      };
    });

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <Avatar className="h-20 w-20 border-2 border-rh-lime/30">
          <AvatarImage src={profile.avatarUrl} alt={profile.displayName} />
          <AvatarFallback className="text-2xl">{profile.displayName[0]}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-3xl font-bold">@{profile.username}</h1>
          <p className="text-rh-muted">{profile.displayName}</p>
          {profile.bio && <p className="mt-2 text-sm text-rh-muted max-w-lg">{profile.bio}</p>}
        </div>
      </div>

      {/* Wallets */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-rh-lime">Wallets</h2>
        <WalletManager
          profileId={profile._id.toString()}
          username={profile.username}
          isOwner={isOwner}
          wallets={wallets.map((w) => ({
            id: w._id.toString(),
            address: w.address,
            verification: w.verification,
          }))}
        />
        {pendingWallets.length > 0 && isOwner && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
            <p className="text-sm text-amber-400 font-medium mb-2">Pending Suggestions</p>
            {pendingWallets.map((w) => (
              <p key={w._id.toString()} className="font-mono text-xs text-rh-muted">
                {w.address}
              </p>
            ))}
          </div>
        )}
      </section>

      {/* PnL Summary */}
      <PnlSummaryCards
        totalRealizedPnlUsd={snapshot?.totalRealizedPnlUsd ?? 0}
        totalUnrealizedPnlUsd={snapshot?.totalUnrealizedPnlUsd ?? 0}
        winRatePct={snapshot?.winRatePct ?? 0}
        tokensTraded={snapshot?.tokensTraded ?? 0}
        snipedCount={snapshot?.snipedCount ?? 0}
      />

      {/* PnL Chart */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-rh-lime">PnL Over Time</h2>
        <PnlChart data={snapshot?.pnlHistory ?? []} />
      </section>

      {/* Positions */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-rh-lime">Positions</h2>
        <PositionsTable positions={positionRows} />
      </section>

      {/* Sniped Feed */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-rh-lime">Sniped Tokens</h2>
        <SnipedFeed tokens={snipedTokens} />
      </section>
    </div>
  );
}
