import Link from "next/link";
import { Gift, Trophy, Sparkles } from "lucide-react";
import { ReferralDashboard } from "@/components/ReferralDashboard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Referrals",
  description:
    "Share your Hood Lens referral code, earn 2× compounding points, and track invites.",
};

export default function ReferralsPage() {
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
            Every successful invite stores their X ID, wallet address, and your unique code.
            Points grow 2× each time — 2, then 4, 8, 16, and so on.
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
