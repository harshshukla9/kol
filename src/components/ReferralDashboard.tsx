"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession, signIn } from "next-auth/react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { resolveTwitterAvatarUrl } from "@/lib/twitterAvatarUrl";
import { cn, truncateAddress } from "@/lib/utils";
import { AnimatedNumber } from "./AnimatedNumber";
import {
  Gift,
  Copy,
  Check,
  Share2,
  Loader2,
  Users,
  Coins,
  Link2,
  Sparkles,
  AlertCircle,
  X,
  ExternalLink,
} from "lucide-react";

interface ReferralRow {
  id: string;
  referralIndex: number;
  pointsAwarded: number;
  username: string;
  displayName: string;
  avatarUrl: string;
  xId: string;
  address: string | null;
  createdAt: string;
}

interface StatsPayload {
  profile: {
    username: string;
    displayName: string;
    avatarUrl: string;
    xId: string;
    referralCode: string;
    referralAddress: string | null;
    referralPoints: number;
    referralCount: number;
    referredByUsername: string | null;
    referredAt: string | null;
  };
  nextReferralPoints: number;
  referrals: ReferralRow[];
}

export function ReferralDashboard() {
  const { data: session, status } = useSession();
  const [stats, setStats] = useState<StatsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const [applyCode, setApplyCode] = useState("");
  const [applying, setApplying] = useState(false);
  const [applyMsg, setApplyMsg] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/referral");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to load");
      setStats(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (status === "authenticated") load();
    if (status === "unauthenticated") setLoading(false);
  }, [status]);

  const shareUrl = useMemo(() => {
    if (!stats?.profile.referralCode || typeof window === "undefined") return "";
    return `${window.location.origin}/?ref=${stats.profile.referralCode}`;
  }, [stats?.profile.referralCode]);

  async function copy(text: string, kind: "code" | "link") {
    await navigator.clipboard.writeText(text);
    setCopied(kind);
    setTimeout(() => setCopied(null), 1600);
  }

  async function handleApply() {
    setApplying(true);
    setApplyMsg(null);
    try {
      const res = await fetch("/api/referral", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referralCode: applyCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      setApplyMsg(`Joined! Your referrer earned ${data.pointsAwarded} pts.`);
      setApplyCode("");
      await load();
    } catch (e) {
      setApplyMsg(e instanceof Error ? e.message : "Failed");
    } finally {
      setApplying(false);
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-hl-border bg-rh-card py-16 text-rh-muted">
        <Loader2 className="h-5 w-5 animate-spin text-rh-lime" />
        Loading referral profile…
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="rounded-2xl border border-dashed border-hl-border bg-white px-6 py-14 text-center">
        <Gift className="mx-auto mb-3 h-10 w-10 text-rh-lime" />
        <h2 className="text-xl font-bold">Sign in to get your referral code</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-rh-muted">
          Earn 2× compounding points for every friend you bring: 2, 4, 8, 16…
        </p>
        <Button className="mt-6" onClick={() => signIn("twitter")}>
          <X className="h-4 w-4" strokeWidth={2.5} />
          Sign in with X
        </Button>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-6 text-center text-red-600">
        <AlertCircle className="mx-auto mb-2 h-6 w-6" />
        {error ?? "Could not load referral profile"}
        <div className="mt-4">
          <Button variant="outline" size="sm" onClick={load}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const { profile, referrals, nextReferralPoints } = stats;

  return (
    <div className="space-y-6">
      {/* Identity card */}
      <div className="relative overflow-hidden rounded-2xl border border-hl-border bg-rh-card p-4 sm:rounded-3xl sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-rh-lime/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
          <Avatar className="h-16 w-16 border-2 border-rh-lime/30">
            <AvatarImage
              src={resolveTwitterAvatarUrl(profile.username, profile.avatarUrl)}
              alt={profile.displayName}
            />
            <AvatarFallback>{profile.displayName[0]}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="truncate text-xl font-bold sm:text-2xl">@{profile.username}</h2>
            <p className="text-sm text-rh-muted">{profile.displayName}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-rh-muted">
              <span>
                X ID: <span className="font-mono text-rh-foreground/80">{profile.xId}</span>
              </span>
              {profile.referralAddress && (
                <span>
                  Wallet:{" "}
                  <span className="font-mono text-rh-foreground/80">
                    {truncateAddress(profile.referralAddress)}
                  </span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Points */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="interactive-card rounded-2xl border border-hl-border bg-rh-card p-4">
          <p className="flex items-center gap-1.5 text-xs text-rh-muted">
            <Coins className="h-3.5 w-3.5" /> Points
          </p>
          <p className="mt-1 text-2xl font-bold text-rh-lime">
            <AnimatedNumber value={profile.referralPoints} format="int" duration={1000} />
          </p>
        </div>
        <div className="interactive-card rounded-2xl border border-hl-border bg-rh-card p-4">
          <p className="flex items-center gap-1.5 text-xs text-rh-muted">
            <Users className="h-3.5 w-3.5" /> Referrals
          </p>
          <p className="mt-1 text-2xl font-bold">
            <AnimatedNumber value={profile.referralCount} format="int" delay={80} duration={1000} />
          </p>
        </div>
        <div className="interactive-card col-span-2 rounded-2xl border border-hl-border bg-rh-card p-4 sm:col-span-1">
          <p className="flex items-center gap-1.5 text-xs text-rh-muted">
            <Sparkles className="h-3.5 w-3.5" /> Next invite
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-300">
            +
            <AnimatedNumber value={nextReferralPoints} format="int" delay={120} duration={900} />{" "}
            pts
          </p>
        </div>
      </div>

      {/* Share code */}
      <div className="space-y-3 rounded-2xl border border-hl-border bg-rh-card p-4 sm:p-5">
        <h3 className="flex items-center gap-2 font-semibold text-rh-dark">
          <Share2 className="h-4 w-4" /> Your unique code
        </h3>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="flex flex-1 items-center justify-between gap-2 rounded-xl border border-rh-lime/30 bg-hl-surface px-4 py-3 font-mono text-lg font-bold tracking-widest text-rh-lime">
            {profile.referralCode}
            <button
              type="button"
              onClick={() => copy(profile.referralCode, "code")}
              className="rounded-lg p-2 text-rh-muted transition-colors hover:bg-hl-green-soft hover:text-rh-dark active:scale-95"
              aria-label="Copy code"
            >
              {copied === "code" ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
          <Button
            variant="secondary"
            className="sm:w-auto"
            onClick={() => copy(shareUrl, "link")}
            disabled={!shareUrl}
          >
            {copied === "link" ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
            Copy invite link
          </Button>
        </div>
        <p className="break-all text-xs text-rh-muted">{shareUrl}</p>
        <p className="text-xs text-rh-muted">
          Points scale 2× each time: 1st = 2, 2nd = 4, 3rd = 8, 4th = 16…
        </p>
      </div>

      {/* Apply someone else's code */}
      {!profile.referredByUsername ? (
        <div className="space-y-3 rounded-2xl border border-hl-border bg-rh-card p-4 sm:p-5">
          <h3 className="flex items-center gap-2 font-semibold text-rh-dark">
            <Gift className="h-4 w-4" /> Enter a referral code
          </h3>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              placeholder="Friend's code"
              value={applyCode}
              onChange={(e) => setApplyCode(e.target.value.toUpperCase())}
              className="font-mono tracking-wider"
            />
            <Button onClick={handleApply} disabled={applying || !applyCode.trim()}>
              {applying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gift className="h-4 w-4" />}
              Apply
            </Button>
          </div>
          {applyMsg && <p className="text-sm text-rh-muted">{applyMsg}</p>}
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-300">
          Referred by{" "}
          <Link href={`/${profile.referredByUsername}`} className="font-semibold hover:underline">
            @{profile.referredByUsername}
          </Link>
        </div>
      )}

      {/* History */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 font-semibold text-rh-dark">
            <Users className="h-4 w-4" /> Your referrals
          </h3>
          <Link
            href="/referrals/leaderboard"
            className="inline-flex items-center gap-1 text-xs text-rh-muted transition-colors hover:text-rh-dark"
          >
            Referral leaderboard <ExternalLink className="h-3 w-3" />
          </Link>
        </div>

        {referrals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-hl-border bg-white px-6 py-10 text-center text-sm text-rh-muted">
            No referrals yet. Share your code to start earning 2× points.
          </div>
        ) : (
          <div className="space-y-2">
            {referrals.map((r, i) => (
              <div
                key={r.id}
                className="interactive-card animate-fade-up flex items-center gap-3 rounded-2xl border border-hl-border bg-rh-card p-3 sm:p-4"
                style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rh-lime/10 font-mono text-xs font-bold text-rh-lime">
                  #{r.referralIndex}
                </span>
                <Avatar className="h-9 w-9">
                  <AvatarImage
                    src={resolveTwitterAvatarUrl(r.username, r.avatarUrl)}
                    alt={r.displayName}
                  />
                  <AvatarFallback>{r.displayName[0]}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/${r.username}`}
                    className="block truncate font-semibold hover:text-rh-dark"
                  >
                    @{r.username}
                  </Link>
                  <p className="truncate text-xs text-rh-muted">
                    {r.address ? truncateAddress(r.address) : `X ID ${r.xId.slice(0, 8)}…`}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full bg-rh-lime/15 px-2.5 py-1 text-xs font-bold tabular-nums text-rh-lime"
                  )}
                >
                  +{r.pointsAwarded}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
