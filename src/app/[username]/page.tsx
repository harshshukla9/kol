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
import { resolveTwitterAvatarUrl } from "@/lib/twitterAvatar";
import type { Address } from "viem";
import { X, Wallet as WalletIcon, LineChart, Layers, Crosshair, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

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
      const pnlPct =
        costBasis > 0
          ? (pos.unrealizedPnlUsd / costBasis) * 100
          : pos.realizedPnlUsd > 0
            ? 100
            : -100;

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
    <div className="space-y-6 sm:space-y-8">
      <div className="relative overflow-hidden rounded-2xl border border-hl-border bg-white p-4 sm:rounded-3xl sm:p-6">
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-rh-lime/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          <Avatar className="h-16 w-16 border-2 border-rh-lime/30 sm:h-20 sm:w-20">
            <AvatarImage
              src={resolveTwitterAvatarUrl(profile.username, profile.avatarUrl)}
              alt={profile.displayName}
            />
            <AvatarFallback className="text-2xl">
              {(profile.displayName || profile.username)[0]}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-2xl font-bold sm:text-3xl">@{profile.username}</h1>
              <a
                href={`https://x.com/${profile.username}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open @${profile.username} on X`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hl-border text-rh-muted transition-all hover:scale-110 hover:border-white/20 hover:bg-white/10 hover:text-white active:scale-95"
              >
                <X className="h-4 w-4" strokeWidth={2.5} />
              </a>
            </div>
            <p className="text-rh-muted">{profile.displayName}</p>
            {profile.bio && (
              <p className="mt-2 max-w-lg text-sm text-rh-muted">{profile.bio}</p>
            )}
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-base font-semibold text-rh-dark sm:text-lg">
          <WalletIcon className="h-4 w-4" />
          Wallets
        </h2>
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
            <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-amber-400">
              <Clock className="h-3.5 w-3.5" />
              Pending Suggestions
            </p>
            {pendingWallets.map((w) => (
              <p key={w._id.toString()} className="break-all font-mono text-xs text-rh-muted">
                {w.address}
              </p>
            ))}
          </div>
        )}
      </section>

      <PnlSummaryCards
        totalRealizedPnlUsd={snapshot?.totalRealizedPnlUsd ?? 0}
        totalUnrealizedPnlUsd={snapshot?.totalUnrealizedPnlUsd ?? 0}
        winRatePct={snapshot?.winRatePct ?? 0}
        tokensTraded={snapshot?.tokensTraded ?? 0}
        snipedCount={snapshot?.snipedCount ?? 0}
      />

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-base font-semibold text-rh-dark sm:text-lg">
          <LineChart className="h-4 w-4" />
          PnL Over Time
        </h2>
        <PnlChart data={snapshot?.pnlHistory ?? []} />
      </section>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-base font-semibold text-rh-dark sm:text-lg">
          <Layers className="h-4 w-4" />
          Positions
        </h2>
        <PositionsTable positions={positionRows} />
      </section>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-base font-semibold text-rh-dark sm:text-lg">
          <Crosshair className="h-4 w-4" />
          Sniped Tokens
        </h2>
        <SnipedFeed tokens={snipedTokens} />
      </section>
    </div>
  );
}
