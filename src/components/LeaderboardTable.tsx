import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { formatPct, formatUsd } from "@/lib/utils";

export interface LeaderboardEntry {
  rank: number;
  username: string;
  displayName: string;
  avatarUrl: string;
  totalPnlUsd: number;
  winRatePct: number;
  snipedCount: number;
  tokensTraded: number;
  walletCount: number;
}

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  sortBy: string;
}

export function LeaderboardTable({ entries, sortBy }: LeaderboardTableProps) {
  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-rh-olive/20 bg-rh-card p-12 text-center text-rh-muted">
        No profiles on the leaderboard yet. Sign in with X to get started.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-rh-olive/20 bg-rh-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>#</TableHead>
            <TableHead>KOL</TableHead>
            <TableHead className={sortBy === "pnl" ? "text-rh-lime" : ""}>Total PnL</TableHead>
            <TableHead className={sortBy === "winrate" ? "text-rh-lime" : ""}>Win Rate</TableHead>
            <TableHead className={sortBy === "sniped" ? "text-rh-lime" : ""}>Sniped</TableHead>
            <TableHead>Tokens</TableHead>
            <TableHead>Wallets</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => (
            <TableRow key={entry.username}>
              <TableCell className="font-mono text-rh-muted">{entry.rank}</TableCell>
              <TableCell>
                <Link
                  href={`/${entry.username}`}
                  className="flex items-center gap-3 hover:text-rh-lime transition-colors"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={entry.avatarUrl} alt={entry.displayName} />
                    <AvatarFallback>{entry.displayName[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">@{entry.username}</p>
                    <p className="text-xs text-rh-muted">{entry.displayName}</p>
                  </div>
                </Link>
              </TableCell>
              <TableCell>
                <span
                  className={
                    entry.totalPnlUsd >= 0 ? "text-emerald-400 font-semibold" : "text-red-400 font-semibold"
                  }
                >
                  {formatUsd(entry.totalPnlUsd)}
                </span>
              </TableCell>
              <TableCell>{formatPct(entry.winRatePct)}</TableCell>
              <TableCell>{entry.snipedCount}</TableCell>
              <TableCell>{entry.tokensTraded}</TableCell>
              <TableCell>{entry.walletCount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
