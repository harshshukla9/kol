import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";
import { formatPct, formatUsd } from "@/lib/utils";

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
  if (positions.length === 0) {
    return (
      <div className="rounded-2xl border border-rh-olive/20 bg-rh-card p-12 text-center text-rh-muted">
        No positions indexed yet. Connect a wallet and sync to see trades.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-rh-olive/20 bg-rh-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Token</TableHead>
            <TableHead>Entry</TableHead>
            <TableHead>Current</TableHead>
            <TableHead>PnL</TableHead>
            <TableHead>Size</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {positions.map((pos) => (
            <TableRow key={pos.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-rh-lime">{pos.tokenSymbol}</span>
                  {pos.isSniped && <Badge variant="sniped">Sniped</Badge>}
                </div>
              </TableCell>
              <TableCell>{formatUsd(pos.avgEntryPrice)}</TableCell>
              <TableCell>{formatUsd(pos.currentPrice)}</TableCell>
              <TableCell>
                <span className={pos.pnlUsd >= 0 ? "text-emerald-400" : "text-red-400"}>
                  {formatUsd(pos.pnlUsd)} ({formatPct(pos.pnlPct)})
                </span>
              </TableCell>
              <TableCell>{pos.holdingSize.toLocaleString()}</TableCell>
              <TableCell>
                <Badge variant={pos.status === "open" ? "default" : "pending"}>
                  {pos.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
