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

export function PositionsTable({ positions }: PositionsTableProps) {
  const [filter, setFilter] = useState<"all" | "open" | "closed">("all");

  if (positions.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-hl-border bg-white px-6 py-12 text-center">
        <Layers className="mx-auto mb-3 h-8 w-8 text-neutral-300" />
        <p className="font-medium">No positions indexed yet</p>
        <p className="mt-1 text-sm text-rh-muted">Connect a wallet and sync to see trades.</p>
      </div>
    );
  }

  const filtered =
    filter === "all" ? positions : positions.filter((p) => p.status === filter);

  return (
    <div className="space-y-3">
      <div className="flex w-fit gap-1 rounded-full border border-hl-border bg-rh-card p-1">
        {(["all", "open", "closed"] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-all active:scale-95",
              filter === key
                ? "bg-rh-lime text-rh-dark"
                : "text-rh-muted hover:bg-hl-surface hover:text-rh-foreground"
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
            className="interactive-card animate-fade-up rounded-2xl border border-hl-border bg-rh-card p-4"
            style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/token/${pos.tokenMint}`}
                    className="font-semibold text-rh-dark transition-colors hover:text-hl-green-ink"
                  >
                    {pos.tokenSymbol}
                  </Link>
                  {pos.isSniped && (
                    <Badge variant="sniped" className="gap-1">
                      <Crosshair className="h-3 w-3" />
                      Sniped
                    </Badge>
                  )}
                </div>
                <TokenAddressLink
                  address={pos.tokenMint}
                  chars={4}
                  className="mt-1 text-xs text-rh-muted hover:text-rh-lime"
                  showIcon={false}
                />
              </div>
              <Badge variant={pos.status === "open" ? "default" : "pending"}>{pos.status}</Badge>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl bg-hl-surface px-3 py-2">
                <p className="text-[10px] uppercase text-rh-muted">Entry</p>
                <p>
                  <AnimatedNumber value={pos.avgEntryPrice} format="usd" delay={Math.min(i, 12) * 35} />
                </p>
              </div>
              <div className="rounded-xl bg-hl-surface px-3 py-2">
                <p className="text-[10px] uppercase text-rh-muted">Current</p>
                <p>
                  <AnimatedNumber
                    value={pos.currentPrice}
                    format="usd"
                    delay={Math.min(i, 12) * 35 + 40}
                  />
                </p>
              </div>
              <div className="rounded-xl bg-hl-surface px-3 py-2">
                <p className="text-[10px] uppercase text-rh-muted">PnL</p>
                <p
                  className={cn(
                    "flex items-center gap-1 font-semibold",
                    pos.pnlUsd >= 0 ? "text-emerald-600" : "text-red-600"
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
                <p className="text-xs text-rh-muted">
                  <AnimatedNumber
                    value={pos.pnlPct}
                    format="pct"
                    delay={Math.min(i, 12) * 35 + 80}
                  />
                </p>
              </div>
              <div className="rounded-xl bg-hl-surface px-3 py-2">
                <p className="text-[10px] uppercase text-rh-muted">Size</p>
                <p>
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
      <div className="hidden overflow-hidden rounded-2xl border border-hl-border bg-rh-card md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-hl-border">
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-rh-muted">
                  Token
                </th>
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-rh-muted">
                  Entry
                </th>
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-rh-muted">
                  Current
                </th>
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-rh-muted">
                  PnL
                </th>
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-rh-muted">
                  Size
                </th>
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-wider text-rh-muted">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((pos) => (
                <tr
                  key={pos.id}
                  className="group border-b border-hl-border/10 transition-colors hover:bg-hl-surface"
                >
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/token/${pos.tokenMint}`}
                          className="font-semibold text-rh-dark transition-colors hover:text-hl-green-ink"
                        >
                          {pos.tokenSymbol}
                        </Link>
                        {pos.isSniped && (
                          <Badge variant="sniped" className="gap-1">
                            <Crosshair className="h-3 w-3" />
                            Sniped
                          </Badge>
                        )}
                      </div>
                      <Link
                        href={`/token/${pos.tokenMint}`}
                        className="hl-mono text-[11px] text-rh-muted transition-colors hover:text-rh-lime"
                        title={pos.tokenMint}
                      >
                        {truncateAddress(pos.tokenMint, 4)}
                      </Link>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <AnimatedNumber value={pos.avgEntryPrice} format="usd" />
                  </td>
                  <td className="px-4 py-3.5">
                    <AnimatedNumber value={pos.currentPrice} format="usd" />
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 font-semibold",
                        pos.pnlUsd >= 0 ? "text-emerald-600" : "text-red-600"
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
                  <td className="px-4 py-3.5">
                    <AnimatedNumber value={pos.holdingSize} format="int" />
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={pos.status === "open" ? "default" : "pending"} className="gap-1">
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
