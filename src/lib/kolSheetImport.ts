import { readFile } from "fs/promises";
import { isAddress } from "viem";
import { connectDB } from "./db";
import { Profile } from "./models/Profile";
import { Wallet } from "./models/Wallet";
import { PnlSnapshot } from "./models/PnlSnapshot";
import {
  fetchTwitterProfileAvatar,
  twitterAvatarFromHandle,
} from "./twitterAvatar";

export interface KolSheetRow {
  username: string;
  address: string;
}

export interface ImportResult {
  createdProfiles: number;
  updatedProfiles: number;
  createdWallets: number;
  skippedWallets: number;
  errors: string[];
  profiles: { username: string; address: string; profileUrl: string }[];
}

export function parseXHandle(value: string): string {
  const trimmed = value.trim();
  const urlMatch = trimmed.match(/(?:https?:\/\/)?(?:www\.)?(?:x\.com|twitter\.com)\/([^/?#\s]+)/i);
  if (urlMatch?.[1]) return urlMatch[1].toLowerCase();

  const handleMatch = trimmed.match(/^@?([a-zA-Z0-9_]+)$/);
  if (handleMatch?.[1]) return handleMatch[1].toLowerCase();

  throw new Error(`Invalid X handle or URL: ${value}`);
}

export function parseKolSheetCsv(content: string): KolSheetRow[] {
  const lines = content.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  const header = lines[0]!.toLowerCase();
  const xIndex = header.includes("x") ? header.split(",").findIndex((h) => h.trim() === "x") : 0;
  const addressIndex = header.includes("address")
    ? header.split(",").findIndex((h) => h.trim() === "address")
    : 1;

  const rows: KolSheetRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]!.trim();
    if (!line) continue;

    const cols = line.split(",").map((c) => c.trim());
    const xValue = cols[xIndex >= 0 ? xIndex : 0];
    const address = cols[addressIndex >= 0 ? addressIndex : 1];

    if (!xValue || !address) continue;

    rows.push({
      username: parseXHandle(xValue),
      address: address.toLowerCase(),
    });
  }

  return rows;
}

function sheetXId(username: string): string {
  return `sheet:${username}`;
}

export async function importKolSheetRows(rows: KolSheetRow[]): Promise<ImportResult> {
  await connectDB();

  const result: ImportResult = {
    createdProfiles: 0,
    updatedProfiles: 0,
    createdWallets: 0,
    skippedWallets: 0,
    errors: [],
    profiles: [],
  };

  for (const row of rows) {
    try {
      if (!isAddress(row.address)) {
        result.errors.push(`@${row.username}: invalid address ${row.address}`);
        continue;
      }

      let profile = await Profile.findOne({ username: row.username });

      const twitterProfile = await fetchTwitterProfileAvatar(row.username);
      const avatarUrl =
        twitterProfile?.avatarUrl ?? twitterAvatarFromHandle(row.username);
      const displayName = twitterProfile?.displayName ?? `@${row.username}`;

      if (!profile) {
        profile = await Profile.create({
          xId: sheetXId(row.username),
          username: row.username,
          displayName,
          avatarUrl,
          referralPoints: 0,
          referralCount: 0,
        });
        result.createdProfiles++;
      } else if (profile.xId.startsWith("sheet:")) {
        // Refresh avatar / display name for sheet-imported KOLs when missing or placeholder
        const needsAvatar = !profile.avatarUrl?.trim();
        const needsName =
          !profile.displayName ||
          profile.displayName === `@${row.username}` ||
          profile.displayName === row.username;
        if (needsAvatar || needsName) {
          await Profile.updateOne(
            { _id: profile._id },
            {
              $set: {
                ...(needsAvatar ? { avatarUrl } : {}),
                ...(needsName ? { displayName } : {}),
              },
            }
          );
        }
        result.updatedProfiles++;
      } else {
        result.updatedProfiles++;
      }

      const existingWallet = await Wallet.findOne({ address: row.address });

      if (existingWallet) {
        if (existingWallet.profileId.toString() !== profile._id.toString()) {
          result.errors.push(
            `@${row.username}: wallet ${row.address} already linked to another profile`
          );
        }
        result.skippedWallets++;
        result.profiles.push({
          username: row.username,
          address: row.address,
          profileUrl: `/${row.username}`,
        });
        continue;
      }

      await Wallet.create({
        profileId: profile._id,
        address: row.address,
        chain: "robinhood",
        verification: "pasted",
        addedBy: profile._id,
      });

      await PnlSnapshot.findOneAndUpdate(
        { profileId: profile._id },
        {
          $setOnInsert: {
            totalRealizedPnlUsd: 0,
            totalUnrealizedPnlUsd: 0,
            winRatePct: 0,
            tokensTraded: 0,
            snipedCount: 0,
            bestTradeUsd: 0,
            worstTradeUsd: 0,
            pnlHistory: [],
            computedAt: new Date(),
          },
        },
        { upsert: true }
      );

      result.createdWallets++;
      result.profiles.push({
        username: row.username,
        address: row.address,
        profileUrl: `/${row.username}`,
      });
    } catch (err) {
      result.errors.push(
        `@${row.username}: ${err instanceof Error ? err.message : "import failed"}`
      );
    }
  }

  return result;
}

export async function importKolSheetFromFile(filePath: string): Promise<ImportResult> {
  const content = await readFile(filePath, "utf-8");
  const rows = parseKolSheetCsv(content);
  return importKolSheetRows(rows);
}
