import Link from "next/link";
import { Gift, Trophy, Coins, Users } from "lucide-react";
import {
  ReferralLeaderboardTable,
  type ReferralLeaderboardEntry,
} from "@/components/ReferralLeaderboardTable";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { getReferralLeaderboard } from "@/lib/referral";
import { resolveTwitterAvatarUrl } from "@/lib/twitterAvatar";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Referral Leaderboard",
  description: "Top HoodKolScan referrers ranked by 2× compounding referral points.",
};

export default async function ReferralLeaderboardPage() {
  const raw = await getReferralLeaderboard(100);

  const entries: ReferralLeaderboardEntry[] = raw.map((e) => ({
    ...e,
    avatarUrl: resolveTwitterAvatarUrl(e.username, e.avatarUrl),
  }));

  const totalPoints = entries.reduce((s, e) => s + e.referralPoints, 0);
  const totalRefs = entries.reduce((s, e) => s + e.referralCount, 0);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="hl-panel-dark hl-panel-enter px-4 py-5 sm:px-8 sm:py-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between sm:gap-6">
          <div className="space-y-2.5">
            <div className="animate-soft-pulse inline-flex items-center gap-2 rounded-full border border-rh-lime/25 bg-rh-lime/10 px-3 py-1 text-xs font-medium text-rh-lime">
              <Trophy className="h-3.5 w-3.5" />
              Referral rankings
            </div>
            <h1 className="hl-brand animate-fade-up text-[22px] text-white sm:text-[28px]">
              Referral Leaderboard
            </h1>
            <p
              className="animate-fade-up max-w-xl text-sm text-white/55 sm:text-[15px]"
              style={{ animationDelay: "60ms" }}
            >
              Public rankings — no account required. Sign in from{" "}
              <Link href="/referrals" className="text-rh-lime hover:underline">
                Referrals
              </Link>{" "}
              to get your code and climb the board.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
            <div
              className="hl-stat min-w-0 rounded-xl border border-white/10 bg-white/5 px-2 py-2 sm:px-4 sm:py-2.5"
              style={{ animationDelay: "80ms" }}
            >
              <div className="flex items-center gap-1 text-[10px] text-white/45 sm:text-xs">
                <Users className="h-3 w-3 shrink-0" /> <span className="truncate">Ranked</span>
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
                <Gift className="h-3 w-3 shrink-0" /> <span className="truncate">Refs</span>
              </div>
              <p className="mt-1 hl-mono text-base font-semibold text-white sm:text-xl">
                <AnimatedNumber value={totalRefs} format="int" delay={160} />
              </p>
            </div>
            <div
              className="hl-stat min-w-0 rounded-xl border border-white/10 bg-white/5 px-2 py-2 sm:px-4 sm:py-2.5"
              style={{ animationDelay: "200ms" }}
            >
              <div className="flex items-center gap-1 text-[10px] text-white/45 sm:text-xs">
                <Coins className="h-3 w-3 shrink-0" /> <span className="truncate">Points</span>
              </div>
              <p className={cn("mt-1 hl-mono truncate text-base font-semibold text-rh-lime sm:text-xl")}>
                <AnimatedNumber value={totalPoints} format="int" delay={220} duration={1100} />
              </p>
            </div>
          </div>
        </div>

        <p className="hl-mono mt-5 border-t border-white/10 pt-4 text-[12px] text-white/45">
          Points: 1st = <span className="text-rh-lime">2</span>, 2nd ={" "}
          <span className="text-rh-lime">4</span>, 3rd = <span className="text-rh-lime">8</span>, 4th
          = <span className="text-rh-lime">16</span>… (2× each time)
        </p>
      </div>

      <ReferralLeaderboardTable entries={entries} />
    </div>
  );
}
