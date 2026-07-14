import { type Address } from "viem";
import { connectDB } from "../db";
import { Transaction } from "../models/Transaction";
import { Position } from "../models/Position";
import { PnlSnapshot } from "../models/PnlSnapshot";
import { TokenLaunch } from "../models/TokenLaunch";
import { Wallet, type IWallet } from "../models/Wallet";
import { CHAIN_CONFIG } from "./config";
import { getPublicClient } from "./viemClient";
import { fetchWalletTransactions } from "./blockscout";
import {
  parseV3SwapsFromReceipt,
  fetchNoxaLaunchLogs,
  formatUnits,
} from "./parseV3Swaps";
import { getTokenMetadata } from "./parseSwapLogs";
import { deriveTokenPriceUsd, getCurrentTokenPriceUsd, isQuoteToken } from "./priceFeed";

interface FifoLot {
  amount: number;
  priceUsd: number;
  boughtAt: Date;
}

interface TokenLedger {
  tokenMint: string;
  tokenSymbol: string;
  lots: FifoLot[];
  realizedPnlUsd: number;
  firstBuyAt?: Date;
  totalBought: number;
  totalSold: number;
}

interface TransactionData {
  walletId: IWallet["_id"];
  txHash: string;
  blockNumber: number;
  blockTime: Date;
  tokenIn: { mint: string; symbol: string; amount: number; priceUsd: number };
  tokenOut: { mint: string; symbol: string; amount: number; priceUsd: number };
  type: "buy" | "sell";
}

const SYNC_CONCURRENCY = 15;

async function processInBatches<T, R>(
  items: T[],
  fn: (item: T) => Promise<R | null>,
  concurrency = SYNC_CONCURRENCY
): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += concurrency) {
    const batch = items.slice(i, i + concurrency);
    const batchResults = await Promise.all(batch.map(fn));
    for (const r of batchResults) {
      if (r !== null) results.push(r);
    }
  }
  return results;
}

export async function syncWallet(walletId: string): Promise<{ synced: number; error?: string }> {
  await connectDB();

  const wallet = await Wallet.findById(walletId);
  if (!wallet) return { synced: 0, error: "Wallet not found" };

  const client = getPublicClient();
  const latestBlock = await client.getBlockNumber();

  const txs = await fetchWalletTransactions(wallet.address);
  const walletLower = wallet.address.toLowerCase();

  const relevantTxs = txs.filter(
    (t) =>
      t.from.toLowerCase() === walletLower &&
      (t.input ?? "0x") !== "0x" &&
      t.isError === "0"
  );

  const existingHashes = new Set(
    (
      await Transaction.find({ walletId: wallet._id }).select("txHash").lean()
    ).map((t) => t.txHash)
  );

  const newTxs = relevantTxs.filter((t) => !existingHashes.has(t.hash));

  const newTransactions = await processInBatches(newTxs, async (tx) => {
    try {
      const receipt = await client.getTransactionReceipt({ hash: tx.hash as `0x${string}` });
      const blockTime = new Date(Number(tx.timeStamp) * 1000);

      const v3Swaps = await parseV3SwapsFromReceipt(
        receipt,
        wallet.address as Address,
        blockTime
      );

      const txDatas: TransactionData[] = [];
      for (const swap of v3Swaps) {
        const txData = await normalizeV3Swap(swap, wallet);
        if (txData) txDatas.push(txData);
      }
      return txDatas.length > 0 ? txDatas : null;
    } catch {
      return null;
    }
  });

  let synced = 0;
  for (const txGroup of newTransactions) {
    if (!txGroup) continue;
    for (const txData of txGroup) {
      const dup = await Transaction.findOne({
        walletId: wallet._id,
        txHash: txData.txHash,
      });
      if (!dup) {
        await Transaction.create(txData);
        synced++;
      }
    }
  }

  await rebuildPositionsForWallet(wallet);
  await rebuildPnlSnapshotForProfile(wallet.profileId.toString());

  wallet.lastSyncedBlock = Number(latestBlock);
  wallet.lastSyncedAt = new Date();
  await wallet.save();

  return { synced };
}

async function indexLaunches(fromBlock: bigint, toBlock: bigint) {
  const noxaLaunches = await fetchNoxaLaunchLogs(fromBlock, toBlock);
  for (const launch of noxaLaunches) {
    const quoteTokens = [CHAIN_CONFIG.wethAddress, CHAIN_CONFIG.usdcAddress].filter(Boolean);
    if (quoteTokens.some((q) => q?.toLowerCase() === launch.token.toLowerCase())) continue;

    await TokenLaunch.findOneAndUpdate(
      { tokenAddress: launch.token.toLowerCase() },
      {
        $setOnInsert: {
          tokenAddress: launch.token.toLowerCase(),
          pairAddress: launch.pool.toLowerCase(),
          poolAddress: launch.pool.toLowerCase(),
          launchSource: "noxa",
          launchedAt: launch.blockTime,
          blockNumber: launch.blockNumber,
        },
      },
      { upsert: true }
    );
  }
}

async function normalizeV3Swap(
  swap: Awaited<ReturnType<typeof parseV3SwapsFromReceipt>>[number],
  wallet: IWallet
): Promise<TransactionData | null> {
  const [inMeta, outMeta] = await Promise.all([
    getTokenMetadata(swap.tokenIn.mint),
    getTokenMetadata(swap.tokenOut.mint),
  ]);

  const amountIn = parseFloat(formatUnits(swap.tokenIn.amount, swap.tokenIn.decimals));
  const amountOut = parseFloat(formatUnits(swap.tokenOut.amount, swap.tokenOut.decimals));

  const tokenMint = swap.type === "buy" ? swap.tokenOut.mint : swap.tokenIn.mint;
  const tokenSymbol = swap.type === "buy" ? outMeta.symbol : inMeta.symbol;
  const tokenAmount = swap.type === "buy" ? amountOut : amountIn;
  const quoteAmount = swap.type === "buy" ? amountIn : amountOut;
  const quoteMint = swap.type === "buy" ? swap.tokenIn.mint : swap.tokenOut.mint;

  const priceUsd = await deriveTokenPriceUsd(tokenMint, tokenAmount, quoteMint, quoteAmount);

  const tokenLeg = {
    mint: tokenMint.toLowerCase(),
    symbol: tokenSymbol,
    amount: tokenAmount,
    priceUsd,
  };

  const quoteLeg = {
    mint: quoteMint.toLowerCase(),
    symbol: swap.type === "buy" ? inMeta.symbol : outMeta.symbol,
    amount: quoteAmount,
    priceUsd: await deriveTokenPriceUsd(quoteMint, quoteAmount, quoteMint, quoteAmount),
  };

  return {
    walletId: wallet._id,
    txHash: swap.txHash,
    blockNumber: swap.blockNumber,
    blockTime: swap.blockTime,
    tokenIn: swap.type === "buy" ? quoteLeg : tokenLeg,
    tokenOut: swap.type === "buy" ? tokenLeg : quoteLeg,
    type: swap.type,
  };
}

async function rebuildPositionsForWallet(wallet: IWallet) {
  const transactions = await Transaction.find({ walletId: wallet._id }).sort({ blockTime: 1 });

  const ledgers = new Map<string, TokenLedger>();

  for (const tx of transactions) {
    const token =
      tx.type === "buy"
        ? {
            mint: tx.tokenOut.mint,
            symbol: tx.tokenOut.symbol,
            amount: tx.tokenOut.amount,
            price: tx.tokenOut.priceUsd,
          }
        : {
            mint: tx.tokenIn.mint,
            symbol: tx.tokenIn.symbol,
            amount: tx.tokenIn.amount,
            price: tx.tokenIn.priceUsd,
          };

    if (isQuoteToken(token.mint as Address)) continue;

    if (!ledgers.has(token.mint)) {
      ledgers.set(token.mint, {
        tokenMint: token.mint,
        tokenSymbol: token.symbol,
        lots: [],
        realizedPnlUsd: 0,
        totalBought: 0,
        totalSold: 0,
      });
    }

    const ledger = ledgers.get(token.mint)!;

    if (tx.type === "buy") {
      ledger.lots.push({ amount: token.amount, priceUsd: token.price, boughtAt: tx.blockTime });
      ledger.totalBought += token.amount;
      if (!ledger.firstBuyAt) ledger.firstBuyAt = tx.blockTime;
    } else {
      let remaining = token.amount;
      while (remaining > 0 && ledger.lots.length > 0) {
        const lot = ledger.lots[0]!;
        const sold = Math.min(remaining, lot.amount);
        ledger.realizedPnlUsd += sold * (token.price - lot.priceUsd);
        lot.amount -= sold;
        remaining -= sold;
        if (lot.amount <= 0) ledger.lots.shift();
      }
      ledger.totalSold += token.amount;
    }
  }

  await Position.deleteMany({ walletId: wallet._id });

  for (const ledger of ledgers.values()) {
    const currentBalance = ledger.lots.reduce((sum, l) => sum + l.amount, 0);
    const currentPrice = await getCurrentTokenPriceUsd(ledger.tokenMint as Address);
    const costBasis = ledger.lots.reduce((sum, l) => sum + l.amount * l.priceUsd, 0);
    const unrealizedPnlUsd =
      currentBalance > 0 ? currentBalance * currentPrice - costBasis : 0;

    const launch = await TokenLaunch.findOne({ tokenAddress: ledger.tokenMint.toLowerCase() });
    const isSniped =
      launch && ledger.firstBuyAt
        ? ledger.firstBuyAt.getTime() - launch.launchedAt.getTime() <=
          CHAIN_CONFIG.snipeWindowSeconds * 1000
        : false;

    const avgEntryPrice =
      currentBalance > 0 ? costBasis / currentBalance : ledger.totalBought > 0 ? 0 : 0;

    await Position.create({
      walletId: wallet._id,
      tokenMint: ledger.tokenMint,
      tokenSymbol: ledger.tokenSymbol,
      avgEntryPrice,
      currentBalance,
      realizedPnlUsd: ledger.realizedPnlUsd,
      unrealizedPnlUsd,
      firstBuyAt: ledger.firstBuyAt ?? new Date(),
      isSniped,
      tokenLaunchAt: launch?.launchedAt,
      status: currentBalance > 0 ? "open" : "closed",
    });
  }
}

export async function rebuildPnlSnapshotForProfile(profileId: string) {
  const wallets = await Wallet.find({ profileId, verification: { $ne: "pending" } });
  const walletIds = wallets.map((w) => w._id);

  const positions = await Position.find({ walletId: { $in: walletIds } });
  const transactions = await Transaction.find({ walletId: { $in: walletIds } }).sort({
    blockTime: 1,
  });

  const totalRealizedPnlUsd = positions.reduce((s, p) => s + p.realizedPnlUsd, 0);
  const totalUnrealizedPnlUsd = positions.reduce((s, p) => s + p.unrealizedPnlUsd, 0);
  const closedPositions = positions.filter((p) => p.status === "closed");
  const profitable = closedPositions.filter((p) => p.realizedPnlUsd > 0);
  const winRatePct =
    closedPositions.length > 0 ? (profitable.length / closedPositions.length) * 100 : 0;
  const snipedCount = positions.filter((p) => p.isSniped).length;
  const tokensTraded = new Set(positions.map((p) => p.tokenMint)).size;

  const pnlByDate = new Map<string, number>();
  let cumulative = 0;
  for (const tx of transactions) {
    if (tx.type !== "sell") continue;
    const pnl =
      tx.tokenOut.amount * tx.tokenOut.priceUsd - tx.tokenIn.amount * tx.tokenIn.priceUsd;
    cumulative += pnl;
    const date = tx.blockTime.toISOString().split("T")[0]!;
    pnlByDate.set(date, cumulative);
  }

  const pnlHistory = Array.from(pnlByDate.entries()).map(([date, realizedPnlUsd]) => ({
    date,
    realizedPnlUsd,
  }));

  const realizedPnls = positions.map((p) => p.realizedPnlUsd);
  const bestTradeUsd = realizedPnls.length ? Math.max(...realizedPnls) : 0;
  const worstTradeUsd = realizedPnls.length ? Math.min(...realizedPnls) : 0;

  await PnlSnapshot.findOneAndUpdate(
    { profileId },
    {
      totalRealizedPnlUsd,
      totalUnrealizedPnlUsd,
      winRatePct,
      tokensTraded,
      snipedCount,
      bestTradeUsd,
      worstTradeUsd,
      pnlHistory,
      computedAt: new Date(),
    },
    { upsert: true }
  );
}

export async function syncAllWallets(): Promise<{ total: number; synced: number }> {
  await connectDB();

  // Backfill X avatars for sheet-imported profiles (best-effort)
  try {
    const { backfillMissingAvatars } = await import("@/lib/twitterAvatar");
    const n = await backfillMissingAvatars();
    if (n > 0) console.log(`Backfilled ${n} Twitter avatars`);
  } catch (err) {
    console.warn("Avatar backfill skipped:", err);
  }

  const client = getPublicClient();
  const latestBlock = await client.getBlockNumber();

  // Index recent NOXA launches only (full history is too heavy for public RPC)
  const launchFrom = latestBlock > 100_000n ? latestBlock - 100_000n : 0n;
  await indexLaunches(launchFrom, latestBlock).catch(() => {});

  const wallets = await Wallet.find({ verification: { $ne: "pending" } });
  let synced = 0;
  for (const wallet of wallets) {
    const result = await syncWallet(wallet._id.toString());
    synced += result.synced;
    console.log(`Synced ${wallet.address}: ${result.synced} trades`);
  }
  return { total: wallets.length, synced };
}
