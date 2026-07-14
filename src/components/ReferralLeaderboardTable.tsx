"use client";

import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { AnimatedNumber } from "./AnimatedNumber";
import { resolveTwitterAvatarUrl } from "@/lib/twitterAvatarUrl";
import { truncateAddress } from "@/lib/utils";
import { Coins, Gift, Medal, Sparkles, Trophy, Users, X } from "lucide-react";

function TokenDistributionNotice() {
  return (
    <div className="hl-panel-dark flex gap-3 px-4 py-3.5 sm:items-center sm:px-5">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-rh-lime/30 bg-rh-lime/10 text-rh-lime sm:mt-0">
        <Sparkles className="h-4 w-4" />
      </div>
      <p className="text-sm leading-relaxed text-white/70 sm:text-[15px]">
        Tokens will be distributed to the community after token launch —{" "}
        <span className="font-semibold text-rh-lime">make sure you&apos;re on top</span>.
      </p>
    </div>
  );
}

export interface ReferralLeaderboardEntry {
  rank: number;
  username: string;
  displayName: string;
  avatarUrl: string;
  referralCode: string;
  referralPoints: number;
  referralCount: number;
  referralAddress?: string;
  xId: string;
}

function isDemoEntry(xId: string) {
  return xId.startsWith("mock:") || xId.startsWith("sheet:");
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/40">
        <Trophy className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (rank <= 3) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-zinc-200 ring-1 ring-white/20">
        <Medal className="h-3.5 w-3.5" />
      </span>
    );
  }
  return (
    <span className="hl-mono inline-flex h-8 w-8 items-center justify-center text-sm text-white/45">
      {rank}
    </span>
  );
}

export function ReferralLeaderboardTable({ entries }: { entries: ReferralLeaderboardEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="space-y-3">
        <TokenDistributionNotice />
        <div className="hl-panel-dark px-6 py-14 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rh-lime/15 text-rh-lime">
            <Gift className="h-5 w-5" />
          </div>
          <p className="font-medium text-white">No referrals yet</p>
          <p className="mt-1 text-sm text-white/45">
            Be the first to invite friends and climb the board.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <TokenDistributionNotice />
    <div className="hl-panel-dark hl-panel-enter overflow-hidden p-0">
      {/* Mobile */}
      <div className="space-y-3 p-3 md:hidden">
        {entries.map((e, i) => (
          <div
            key={e.username}
            className="animate-fade-up rounded-2xl border border-white/10 bg-white/[0.04] p-4"
            style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }}
          >
            <div className="flex items-center gap-3">
              <RankBadge rank={e.rank} />
              <Avatar className="h-10 w-10 ring-1 ring-white/10">
                <AvatarImage
                  src={resolveTwitterAvatarUrl(e.username, e.avatarUrl)}
                  alt={e.displayName}
                />
                <AvatarFallback>{e.displayName[0]}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  {isDemoEntry(e.xId) ? (
                    <span className="truncate font-semibold text-white">@{e.username}</span>
                  ) : (
                    <Link
                      href={`/${e.username}`}
                      className="truncate font-semibold text-white hover:text-rh-lime"
                    >
                      @{e.username}
                    </Link>
                  )}
                  {!isDemoEntry(e.xId) && (
                    <a
                      href={`https://x.com/${e.username}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/40 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </a>
                  )}
                </div>
                <p className="hl-mono text-[10px] text-rh-lime">{e.referralCode}</p>
              </div>
              <div className="text-right">
                <p className="hl-mono font-bold text-rh-lime">
                  <AnimatedNumber
                    value={e.referralPoints}
                    format="int"
                    delay={Math.min(i, 12) * 35}
                    duration={900}
                  />
                </p>
                <p className="text-[10px] text-white/40">
                  <AnimatedNumber
                    value={e.referralCount}
                    format="int"
                    delay={Math.min(i, 12) * 35 + 40}
                  />{" "}
                  refs
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10">
              <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                #
              </th>
              <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                User
              </th>
              <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                Code
              </th>
              <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                X ID
              </th>
              <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                Address
              </th>
              <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3 w-3" /> Refs
                </span>
              </th>
              <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                <span className="inline-flex items-center gap-1">
                  <Coins className="h-3 w-3" /> Points
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e, i) => (
              <tr
                key={e.username}
                className="border-b border-white/[0.06] transition-colors hover:bg-white/[0.04]"
              >
                <td className="px-4 py-3.5">
                  <RankBadge rank={e.rank} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 ring-1 ring-white/10">
                      <AvatarImage
                        src={resolveTwitterAvatarUrl(e.username, e.avatarUrl)}
                        alt={e.displayName}
                      />
                      <AvatarFallback>{e.displayName[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-1.5">
                        {isDemoEntry(e.xId) ? (
                          <span className="font-semibold text-white">@{e.username}</span>
                        ) : (
                          <Link
                            href={`/${e.username}`}
                            className="font-semibold text-white hover:text-rh-lime"
                          >
                            @{e.username}
                          </Link>
                        )}
                        {!isDemoEntry(e.xId) && (
                          <a
                            href={`https://x.com/${e.username}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-white/40 hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                          </a>
                        )}
                      </div>
                      <p className="text-xs text-white/40">{e.displayName}</p>
                    </div>
                  </div>
                </td>
                <td className="hl-mono px-4 py-3.5 text-xs text-rh-lime">{e.referralCode}</td>
                <td className="hl-mono px-4 py-3.5 text-xs text-white/40">
                  {e.xId.startsWith("sheet:") || e.xId.startsWith("mock:")
                    ? "—"
                    : truncateAddress(e.xId, 4)}
                </td>
                <td className="hl-mono px-4 py-3.5 text-xs text-white/40">
                  {e.referralAddress ? truncateAddress(e.referralAddress) : "—"}
                </td>
                <td className="hl-mono px-4 py-3.5 text-white/80">
                  <AnimatedNumber
                    value={e.referralCount}
                    format="int"
                    delay={Math.min(i, 20) * 30}
                  />
                </td>
                <td className="px-4 py-3.5">
                  <span className="hl-mono font-bold text-rh-lime">
                    <AnimatedNumber
                      value={e.referralPoints}
                      format="int"
                      delay={Math.min(i, 20) * 30 + 40}
                      duration={900}
                    />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
    </div>
  );
}
