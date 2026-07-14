import { connectDB } from "@/lib/db";
import { TokenLaunch } from "@/lib/models/TokenLaunch";
import { Wallet } from "@/lib/models/Wallet";
import { Profile } from "@/lib/models/Profile";
import { Position } from "@/lib/models/Position";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { TokenAddressLink } from "@/components/GeckoTerminalEmbed";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import Link from "next/link";
import {
  Crosshair,
  Rocket,
  TrendingUp,
  Users,
  Calendar,
} from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Launches",
  description:
    "Memecoin launches on Robinhood Chain tracked by HoodKolScan — KOL buyers, snipes, and PnL.",
};

export default async function LaunchesPage() {
  await connectDB();

  const launches = await TokenLaunch.find({ launchSource: "noxa" })
    .sort({ launchedAt: -1 })
    .limit(50)
    .lean();

  const wallets = await Wallet.find({ verification: { $ne: "pending" } }).lean();
  const walletMap = new Map(wallets.map((w) => [w._id.toString(), w]));
  const profiles = await Profile.find().lean();
  const profileMap = new Map(profiles.map((p) => [p._id.toString(), p]));

  const launchStats = await Promise.all(
    launches.map(async (launch) => {
      const positions = await Position.find({
        tokenMint: launch.tokenAddress,
        walletId: { $in: wallets.map((w) => w._id) },
      }).lean();

      const kolBuyers = positions.map((pos) => {
        const wallet = walletMap.get(pos.walletId.toString());
        const profile = wallet ? profileMap.get(wallet.profileId.toString()) : null;
        const totalPnl = pos.realizedPnlUsd + pos.unrealizedPnlUsd;
        return {
          username: profile?.username ?? "unknown",
          totalPnl,
          isSniped: pos.isSniped,
          status: pos.status,
        };
      });

      return {
        tokenAddress: launch.tokenAddress,
        launchedAt: launch.launchedAt,
        kolBuyers,
        totalKolPnl: kolBuyers.reduce((s, k) => s + k.totalPnl, 0),
      };
    })
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="hl-panel-dark hl-panel-enter px-4 py-5 sm:px-8 sm:py-8">
        <div className="space-y-2">
          <div className="animate-soft-pulse inline-flex items-center gap-2 rounded-full border border-rh-lime/25 bg-rh-lime/10 px-3 py-1 text-xs font-medium text-rh-lime">
            <Rocket className="h-3.5 w-3.5" />
            NOXA launches
          </div>
          <h1 className="hl-brand animate-fade-up text-[22px] text-white sm:text-[28px]">
            Memecoin Launches
          </h1>
          <p
            className="animate-fade-up max-w-2xl text-sm text-white/55 sm:text-[15px]"
            style={{ animationDelay: "60ms" }}
          >
            Recent token launches on Robinhood Chain. Tap a trimmed address to open GeckoTerminal
            in HoodKolScan.
          </p>
        </div>
      </div>

      {launchStats.length === 0 ? (
        <div className="hl-panel-dark px-6 py-14 text-center">
          <Rocket className="mx-auto mb-3 h-8 w-8 text-white/30" />
          <p className="font-medium text-white">No launches indexed yet</p>
          <p className="mt-1 text-sm text-white/45">Run sync to pull NOXA Fun launches.</p>
        </div>
      ) : (
        <div className="hl-panel-dark overflow-hidden p-0">
          {/* Mobile cards */}
          <div className="space-y-3 p-3 md:hidden">
            {launchStats.map((launch, i) => {
              const snipers = launch.kolBuyers.filter((k) => k.isSniped).length;
              return (
                <div
                  key={launch.tokenAddress}
                  className="animate-fade-up rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                  style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <TokenAddressLink address={launch.tokenAddress} chars={6} />
                    <span
                      className={cn(
                        "hl-mono shrink-0 text-sm font-semibold",
                        launch.totalKolPnl >= 0 ? "text-rh-lime" : "text-red-400"
                      )}
                    >
                      <AnimatedNumber
                        value={launch.totalKolPnl}
                        format="usd"
                        delay={Math.min(i, 12) * 40}
                        duration={850}
                      />
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-white/45">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {launch.launchedAt.toLocaleDateString()}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {launch.kolBuyers.length} KOLs
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Crosshair className="h-3 w-3" />
                      {snipers || "—"} snipers
                    </span>
                  </div>

                  {launch.kolBuyers.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {launch.kolBuyers.map((k) => (
                        <Link key={k.username} href={`/${k.username}`}>
                          <Badge
                            variant={k.totalPnl >= 0 ? "verified" : "destructive"}
                            className={cn(
                              "transition-transform active:scale-95 hover:scale-105",
                              k.totalPnl >= 0
                                ? "border-emerald-400/30 bg-emerald-400/15 text-emerald-300"
                                : "border-rose-400/30 bg-rose-400/15 text-rose-300"
                            )}
                          >
                            @{k.username}
                          </Badge>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                    Token
                  </th>
                  <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                    Launched
                  </th>
                  <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                    KOLs Traded
                  </th>
                  <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                    <span className="inline-flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" /> Combined PnL
                    </span>
                  </th>
                  <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                    <span className="inline-flex items-center gap-1">
                      <Crosshair className="h-3 w-3" /> Snipers
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {launchStats.map((launch) => (
                  <tr
                    key={launch.tokenAddress}
                    className="border-b border-white/[0.06] transition-colors hover:bg-white/[0.04]"
                  >
                    <td className="px-4 py-3.5">
                      <TokenAddressLink address={launch.tokenAddress} chars={6} />
                    </td>
                    <td className="hl-mono px-4 py-3.5 text-sm text-white/45">
                      {launch.launchedAt.toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {launch.kolBuyers.map((k) => (
                          <Link key={k.username} href={`/${k.username}`}>
                            <Badge
                              variant={k.totalPnl >= 0 ? "verified" : "destructive"}
                              className={cn(
                                "transition-transform hover:scale-105",
                                k.totalPnl >= 0
                                  ? "border-emerald-400/30 bg-emerald-400/15 text-emerald-300"
                                  : "border-rose-400/30 bg-rose-400/15 text-rose-300"
                              )}
                            >
                              @{k.username}
                            </Badge>
                          </Link>
                        ))}
                        {launch.kolBuyers.length === 0 && (
                          <span className="text-xs text-white/40">—</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          "hl-mono font-semibold",
                          launch.totalKolPnl >= 0 ? "text-rh-lime" : "text-red-400"
                        )}
                      >
                        <AnimatedNumber value={launch.totalKolPnl} format="usd" duration={850} />
                      </span>
                    </td>
                    <td className="hl-mono px-4 py-3.5 text-white/80">
                      <AnimatedNumber
                        value={launch.kolBuyers.filter((k) => k.isSniped).length}
                        format="int"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
