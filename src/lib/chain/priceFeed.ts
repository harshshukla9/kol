import { type Address } from "viem";
import { connectDB } from "../db";
import { Transaction } from "../models/Transaction";
import { CHAIN_CONFIG } from "./config";
import { getTokenMetadata } from "./parseSwapLogs";

const STABLECOINS = new Set(
  [CHAIN_CONFIG.usdcAddress, CHAIN_CONFIG.wethAddress]
    .filter(Boolean)
    .map((a) => a!.toLowerCase())
);

let cachedEthPrice = 0;
let ethPriceFetchedAt = 0;

export function isQuoteToken(address: string): boolean {
  return STABLECOINS.has(address.toLowerCase());
}

export async function deriveTokenPriceUsd(
  tokenAddress: Address,
  amount: number,
  quoteAddress: Address,
  quoteAmount: number
): Promise<number> {
  if (amount <= 0) return 0;

  const quotePrice = await getQuoteTokenPriceUsd(quoteAddress);
  const totalUsd = quoteAmount * quotePrice;
  return totalUsd / amount;
}

export async function getQuoteTokenPriceUsd(address: Address): Promise<number> {
  const lower = address.toLowerCase();

  if (CHAIN_CONFIG.usdcAddress && lower === CHAIN_CONFIG.usdcAddress.toLowerCase()) {
    return 1;
  }

  if (CHAIN_CONFIG.wethAddress && lower === CHAIN_CONFIG.wethAddress.toLowerCase()) {
    return await fetchEthPriceUsd();
  }

  return 0;
}

async function fetchEthPriceUsd(): Promise<number> {
  if (cachedEthPrice > 0 && Date.now() - ethPriceFetchedAt < 300_000) {
    return cachedEthPrice;
  }

  const envPrice = Number(process.env.ETH_PRICE_USD ?? "0");
  if (envPrice > 0) {
    cachedEthPrice = envPrice;
    ethPriceFetchedAt = Date.now();
    return envPrice;
  }

  try {
    const res = await fetch(
      `${CHAIN_CONFIG.explorerApiUrl}?module=stats&action=ethprice`,
      { next: { revalidate: 300 } }
    );
    const data = await res.json();
    const price = parseFloat(data?.result?.ethusd ?? "0");
    if (!isNaN(price) && price > 0) {
      cachedEthPrice = price;
      ethPriceFetchedAt = Date.now();
      return price;
    }
  } catch {
    // fall through
  }

  // Fallback ETH price when explorer has no feed
  cachedEthPrice = 2500;
  ethPriceFetchedAt = Date.now();
  return cachedEthPrice;
}

export async function getCurrentTokenPriceUsd(tokenAddress: Address): Promise<number> {
  if (isQuoteToken(tokenAddress)) {
    return getQuoteTokenPriceUsd(tokenAddress);
  }

  await connectDB();
  const mint = tokenAddress.toLowerCase();

  const lastSell = await Transaction.findOne({
    $or: [{ "tokenIn.mint": mint }, { "tokenOut.mint": mint }],
  })
    .sort({ blockTime: -1 })
    .lean();

  if (lastSell) {
    if (lastSell.tokenOut.mint === mint) return lastSell.tokenOut.priceUsd;
    if (lastSell.tokenIn.mint === mint) return lastSell.tokenIn.priceUsd;
  }

  void getTokenMetadata(tokenAddress);
  return 0;
}
