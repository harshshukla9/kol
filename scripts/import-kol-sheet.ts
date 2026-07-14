import path from "path";
import { config } from "dotenv";
import { importKolSheetFromFile } from "../src/lib/kolSheetImport";

config({ path: path.join(process.cwd(), ".env.local") });

async function main() {
  const sheetPath =
    process.env.KOL_SHEET_PATH ??
    path.join(process.cwd(), "robinhood wallet-Sheet1.csv");

  console.log(`Importing KOL wallets from: ${sheetPath}`);

  const result = await importKolSheetFromFile(sheetPath);

  console.log("\n--- Import complete ---");
  console.log(`Profiles created: ${result.createdProfiles}`);
  console.log(`Profiles updated: ${result.updatedProfiles}`);
  console.log(`Wallets created:  ${result.createdWallets}`);
  console.log(`Wallets skipped:  ${result.skippedWallets}`);

  if (result.profiles.length) {
    console.log("\nImported KOLs:");
    for (const p of result.profiles) {
      console.log(`  @${p.username} → ${p.address} → http://localhost:3000${p.profileUrl}`);
    }
  }

  if (result.errors.length) {
    console.log("\nErrors:");
    for (const e of result.errors) {
      console.log(`  ${e}`);
    }
  }

  process.exit(result.errors.length ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
