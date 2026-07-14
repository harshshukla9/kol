import { connectDB } from "@/lib/db";
import { TokenLaunch } from "@/lib/models/TokenLaunch";
import { Wallet } from "@/lib/models/Wallet";
import { Profile } from "@/lib/models/Profile";
import { Position } from "@/lib/models/Position";
import { formatUsd, truncateAddress } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-rh-lime">Memecoin Launches</h1>
        <p className="text-rh-muted mt-1">
          NOXA Fun / GMGN-style launches on Robinhood Chain — tracked KOL wallet activity
        </p>
      </div>

      <div className="rounded-2xl border border-rh-olive/20 bg-rh-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Token</TableHead>
              <TableHead>Launched</TableHead>
              <TableHead>KOLs Traded</TableHead>
              <TableHead>Combined KOL PnL</TableHead>
              <TableHead>Snipers</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {launchStats.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-rh-muted py-12">
                  No launches indexed yet. Run sync to pull NOXA Fun launches.
                </TableCell>
              </TableRow>
            ) : (
              launchStats.map((launch) => (
                <TableRow key={launch.tokenAddress}>
                  <TableCell>
                    <a
                      href={`https://robinhoodchain.blockscout.com/token/${launch.tokenAddress}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-sm text-rh-lime hover:underline"
                    >
                      {truncateAddress(launch.tokenAddress, 6)}
                    </a>
                  </TableCell>
                  <TableCell className="text-sm text-rh-muted">
                    {launch.launchedAt.toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {launch.kolBuyers.map((k) => (
                        <Link key={k.username} href={`/${k.username}`}>
                          <Badge variant={k.totalPnl >= 0 ? "verified" : "destructive"}>
                            @{k.username}
                          </Badge>
                        </Link>
                      ))}
                      {launch.kolBuyers.length === 0 && (
                        <span className="text-rh-muted text-xs">—</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span
                      className={
                        launch.totalKolPnl >= 0 ? "text-emerald-400" : "text-red-400"
                      }
                    >
                      {formatUsd(launch.totalKolPnl)}
                    </span>
                  </TableCell>
                  <TableCell>
                    {launch.kolBuyers.filter((k) => k.isSniped).length || "—"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
