import path from "path";
import { config } from "dotenv";
import { connectDB } from "../src/lib/db";
import { importKolSheetFromFile } from "../src/lib/kolSheetImport";
import { syncAllWallets } from "../src/lib/chain/pnlEngine";

config({ path: path.join(process.cwd(), ".env.local") });

async function main() {
  console.log("Syncing all KOL wallets on Robinhood Chain mainnet...");
  await connectDB();
  const syncResult = await syncAllWallets();
  console.log(`\nWallets synced: ${syncResult.total}, New trades indexed: ${syncResult.synced}`);
  console.log("\nDone! View at http://localhost:3000/leaderboard");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
