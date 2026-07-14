"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "./ui/badge";
import { TokenAddressLink } from "./GeckoTerminalEmbed";
import { AnimatedNumber } from "./AnimatedNumber";
import { cn, truncateAddress } from "@/lib/utils";
import {
  Crosshair,
  Layers,
  TrendingDown,
  TrendingUp,
  CircleDot,
} from "lucide-react";

interface PositionRow {
  id: string;
  tokenSymbol: string;
  tokenMint: string;
  avgEntryPrice: number;
  currentPrice: number;
  pnlUsd: number;
  pnlPct: number;
  holdingSize: number;
  status: "open" | "closed";
  isSniped: boolean;
}

interface PositionsTableProps {
  positions: PositionRow[];
}

const darkBadge =
  "border-white/10 bg-white/10 text-white/80 [&]:border-white/10";

export function PositionsTable({ positions }: PositionsTableProps) {
  const [filter, setFilter] = useState<"all" | "open" | "closed">("all");

  if (positions.length === 0) {
    return (
      <div className="hl-panel-dark px-6 py-12 text-center">
        <Layers className="mx-auto mb-3 h-8 w-8 text-white/30" />
        <p className="font-medium text-white">No positions indexed yet</p>
        <p className="mt-1 text-sm text-white/45">Connect a wallet and sync to see trades.</p>
      </div>
    );
  }

  const filtered =
    filter === "all" ? positions : positions.filter((p) => p.status === filter);

  return (
    <div className="space-y-3">
      <div className="flex w-fit gap-1 rounded-full border border-white/10 bg-rh-dark p-1">
        {(["all", "open", "closed"] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-all active:scale-95",
              filter === key
                ? "bg-rh-lime text-rh-dark"
                : "text-white/50 hover:bg-white/10 hover:text-white"
            )}
          >
            {key}
          </button>
        ))}
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {filtered.map((pos, i) => (
          <div
            key={pos.id}
            className="animate-fade-up rounded-2xl border border-white/10 bg-rh-dark p-4"
            style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/token/${pos.tokenMint}`}
                    className="font-semibold text-white transition-colors hover:text-rh-lime"
                  >
                    {pos.tokenSymbol}
                  </Link>
                  {pos.isSniped && (
                    <Badge
                      variant="sniped"
                      className="gap-1 border-violet-400/30 bg-violet-400/15 text-violet-200"
                    >
                      <Crosshair className="h-3 w-3" />
                      Sniped
                    </Badge>
                  )}
                </div>
                <TokenAddressLink
                  address={pos.tokenMint}
                  chars={4}
                  className="mt-1 text-xs text-white/45 hover:text-rh-lime"
                  showIcon={false}
                />
              </div>
              <Badge
                variant={pos.status === "open" ? "default" : "pending"}
                className={
                  pos.status === "open"
                    ? "border-rh-lime/30 bg-rh-lime/15 text-rh-lime"
                    : darkBadge
                }
              >
                {pos.status}
              </Badge>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl bg-white/5 px-3 py-2">
                <p className="text-[10px] uppercase text-white/40">Entry</p>
                <p className="hl-mono text-white">
                  <AnimatedNumber value={pos.avgEntryPrice} format="usd" delay={Math.min(i, 12) * 35} />
                </p>
              </div>
              <div className="rounded-xl bg-white/5 px-3 py-2">
                <p className="text-[10px] uppercase text-white/40">Current</p>
                <p className="hl-mono text-white">
                  <AnimatedNumber
                    value={pos.currentPrice}
                    format="usd"
                    delay={Math.min(i, 12) * 35 + 40}
                  />
                </p>
              </div>
              <div className="rounded-xl bg-white/5 px-3 py-2">
                <p className="text-[10px] uppercase text-white/40">PnL</p>
                <p
                  className={cn(
                    "flex items-center gap-1 font-semibold",
                    pos.pnlUsd >= 0 ? "text-rh-lime" : "text-red-400"
                  )}
                >
                  {pos.pnlUsd >= 0 ? (
                    <TrendingUp className="h-3.5 w-3.5" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5" />
                  )}
                  <AnimatedNumber
                    value={pos.pnlUsd}
                    format="usd"
                    delay={Math.min(i, 12) * 35 + 60}
                  />
                </p>
                <p className="text-xs text-white/45">
                  <AnimatedNumber
                    value={pos.pnlPct}
                    format="pct"
                    delay={Math.min(i, 12) * 35 + 80}
                  />
                </p>
              </div>
              <div className="rounded-xl bg-white/5 px-3 py-2">
                <p className="text-[10px] uppercase text-white/40">Size</p>
                <p className="hl-mono text-white">
                  <AnimatedNumber
                    value={pos.holdingSize}
                    format="int"
                    delay={Math.min(i, 12) * 35 + 100}
                  />
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hl-panel-dark hidden overflow-hidden p-0 md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                  Token
                </th>
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                  Entry
                </th>
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                  Current
                </th>
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                  PnL
                </th>
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                  Size
                </th>
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-white/40">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((pos) => (
                <tr
                  key={pos.id}
                  className="group border-b border-white/[0.06] transition-colors hover:bg-white/[0.04]"
                >
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/token/${pos.tokenMint}`}
                          className="font-semibold text-white transition-colors hover:text-rh-lime"
                        >
                          {pos.tokenSymbol}
                        </Link>
                        {pos.isSniped && (
                          <Badge
                            variant="sniped"
                            className="gap-1 border-violet-400/30 bg-violet-400/15 text-violet-200"
                          >
                            <Crosshair className="h-3 w-3" />
                            Sniped
                          </Badge>
                        )}
                      </div>
                      <Link
                        href={`/token/${pos.tokenMint}`}
                        className="hl-mono text-[11px] text-white/40 transition-colors hover:text-rh-lime"
                        title={pos.tokenMint}
                      >
                        {truncateAddress(pos.tokenMint, 4)}
                      </Link>
                    </div>
                  </td>
                  <td className="hl-mono px-4 py-3.5 text-white/80">
                    <AnimatedNumber value={pos.avgEntryPrice} format="usd" />
                  </td>
                  <td className="hl-mono px-4 py-3.5 text-white/80">
                    <AnimatedNumber value={pos.currentPrice} format="usd" />
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 font-semibold",
                        pos.pnlUsd >= 0 ? "text-rh-lime" : "text-red-400"
                      )}
                    >
                      {pos.pnlUsd >= 0 ? (
                        <TrendingUp className="h-3.5 w-3.5" />
                      ) : (
                        <TrendingDown className="h-3.5 w-3.5" />
                      )}
                      <AnimatedNumber value={pos.pnlUsd} format="usd" /> (
                      <AnimatedNumber value={pos.pnlPct} format="pct" />)
                    </span>
                  </td>
                  <td className="hl-mono px-4 py-3.5 text-white/80">
                    <AnimatedNumber value={pos.holdingSize} format="int" />
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge
                      variant={pos.status === "open" ? "default" : "pending"}
                      className={cn(
                        "gap-1",
                        pos.status === "open"
                          ? "border-rh-lime/30 bg-rh-lime/15 text-rh-lime"
                          : darkBadge
                      )}
                    >
                      <CircleDot className="h-3 w-3" />
                      {pos.status}
                    </Badge>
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
