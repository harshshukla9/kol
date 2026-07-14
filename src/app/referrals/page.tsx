import Link from "next/link";
import { Gift, Trophy, Sparkles, Users, Coins, X } from "lucide-react";
import { auth, signIn } from "@/lib/auth";
import { ReferralDashboard } from "@/components/ReferralDashboard";
import {
  ReferralLeaderboardTable,
  type ReferralLeaderboardEntry,
} from "@/components/ReferralLeaderboardTable";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { getReferralLeaderboard } from "@/lib/referral";
import { resolveTwitterAvatarUrl } from "@/lib/twitterAvatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Referrals",
  description:
    "Browse the HoodKolScan referral leaderboard. Sign in to get your code and earn 2× compounding points.",
};

async function loadLeaderboard(): Promise<ReferralLeaderboardEntry[]> {
  const raw = await getReferralLeaderboard(100);
  return raw.map((e) => ({
    ...e,
    avatarUrl: resolveTwitterAvatarUrl(e.username, e.avatarUrl),
  }));
}

function LeaderboardStats({ entries }: { entries: ReferralLeaderboardEntry[] }) {
  const totalPoints = entries.reduce((s, e) => s + e.referralPoints, 0);
  const totalRefs = entries.reduce((s, e) => s + e.referralCount, 0);

  return (
    <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
      <div className="hl-stat min-w-0 rounded-xl border border-white/10 bg-white/5 px-2 py-2 sm:px-4 sm:py-2.5">
        <div className="flex items-center gap-1 text-[10px] text-white/45 sm:text-xs">
          <Users className="h-3 w-3 shrink-0" /> <span className="truncate">Ranked</span>
        </div>
        <p className="mt-1 hl-mono text-base font-semibold text-white sm:text-xl">
          <AnimatedNumber value={entries.length} format="int" delay={80} />
        </p>
      </div>
      <div
        className="hl-stat min-w-0 rounded-xl border border-white/10 bg-white/5 px-2 py-2 sm:px-4 sm:py-2.5"
        style={{ animationDelay: "60ms" }}
      >
        <div className="flex items-center gap-1 text-[10px] text-white/45 sm:text-xs">
          <Gift className="h-3 w-3 shrink-0" /> <span className="truncate">Refs</span>
        </div>
        <p className="mt-1 hl-mono text-base font-semibold text-white sm:text-xl">
          <AnimatedNumber value={totalRefs} format="int" delay={120} />
        </p>
      </div>
      <div
        className="hl-stat min-w-0 rounded-xl border border-white/10 bg-white/5 px-2 py-2 sm:px-4 sm:py-2.5"
        style={{ animationDelay: "120ms" }}
      >
        <div className="flex items-center gap-1 text-[10px] text-white/45 sm:text-xs">
          <Coins className="h-3 w-3 shrink-0" /> <span className="truncate">Points</span>
        </div>
        <p className={cn("mt-1 hl-mono truncate text-base font-semibold text-rh-lime sm:text-xl")}>
          <AnimatedNumber value={totalPoints} format="int" delay={160} duration={1100} />
        </p>
      </div>
    </div>
  );
}

export default async function ReferralsPage() {
  const session = await auth();
  const entries = await loadLeaderboard();

  // Guest: public leaderboard, no sign-in required
  if (!session?.user) {
    return (
      <div className="space-y-5 sm:space-y-6">
        <div className="hl-panel-dark hl-panel-enter px-4 py-5 sm:px-8 sm:py-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between sm:gap-6">
            <div className="space-y-2.5">
              <div className="animate-soft-pulse inline-flex items-center gap-2 rounded-full border border-rh-lime/25 bg-rh-lime/10 px-3 py-1 text-xs font-medium text-rh-lime">
                <Trophy className="h-3.5 w-3.5" />
                Public rankings
              </div>
              <h1 className="hl-brand animate-fade-up text-[22px] text-white sm:text-[28px]">
                Referral Leaderboard
              </h1>
              <p
                className="animate-fade-up max-w-xl text-sm text-white/55 sm:text-[15px]"
                style={{ animationDelay: "60ms" }}
              >
                Browse top referrers without an account. Sign in with X to get your unique code and
                earn 2× compounding points.
              </p>
            </div>
            <LeaderboardStats entries={entries} />
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="hl-mono text-[12px] text-white/45">
              Points: 1st = <span className="text-rh-lime">2</span>, 2nd ={" "}
              <span className="text-rh-lime">4</span>, 3rd = <span className="text-rh-lime">8</span>…
            </p>
            <form
              action={async () => {
                "use server";
                await signIn("twitter");
              }}
            >
              <Button type="submit" size="sm" className="w-full sm:w-auto">
                <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                Sign in for your code
              </Button>
            </form>
          </div>
        </div>

        <ReferralLeaderboardTable entries={entries} />
      </div>
    );
  }

  // Signed in: personal referral dashboard + link to full board
  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="relative overflow-hidden rounded-2xl border border-hl-border bg-white px-4 py-6 sm:rounded-3xl sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -right-12 top-0 h-40 w-40 rounded-full bg-rh-lime/10 blur-3xl" />
        <div className="relative space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-rh-lime/30 bg-hl-green-soft px-3 py-1 text-xs font-medium text-hl-green-ink">
            <Gift className="h-3.5 w-3.5" />
            Referral program
          </div>
          <h1 className="hl-brand text-[22px] text-rh-dark sm:text-[28px]">Your referrals</h1>
          <p className="max-w-2xl text-sm text-rh-muted sm:text-base">
            Every successful invite stores their X ID, wallet address, and your unique code. Points
            grow 2× each time — 2, then 4, 8, 16, and so on.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/referrals/leaderboard"
              className="inline-flex items-center gap-1.5 rounded-full border border-hl-border bg-hl-surface px-3 py-1.5 text-xs text-rh-muted transition-colors hover:border-rh-lime/40 hover:text-rh-dark"
            >
              <Trophy className="h-3.5 w-3.5" />
              Referral leaderboard
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-hl-border bg-hl-surface px-3 py-1.5 text-xs text-rh-muted">
              <Sparkles className="h-3.5 w-3.5" />
              2× compounding points
            </span>
          </div>
        </div>
      </div>

      <ReferralDashboard />
    </div>
  );
}
