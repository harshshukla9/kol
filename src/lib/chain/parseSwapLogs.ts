import { erc20Abi, formatUnits, type Address, type Log } from "viem";
import { getPublicClient } from "./viemClient";
import { CHAIN_CONFIG } from "./config";

const UNISWAP_V2_PAIR_ABI = [
  {
    type: "event",
    name: "Swap",
    inputs: [
      { name: "sender", type: "address", indexed: true },
      { name: "amount0In", type: "uint256", indexed: false },
      { name: "amount1In", type: "uint256", indexed: false },
      { name: "amount0Out", type: "uint256", indexed: false },
      { name: "amount1Out", type: "uint256", indexed: false },
      { name: "to", type: "address", indexed: true },
    ],
  },
  {
    type: "function",
    name: "token0",
    inputs: [],
    outputs: [{ type: "address" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "token1",
    inputs: [],
    outputs: [{ type: "address" }],
    stateMutability: "view",
  },
] as const;

const UNISWAP_V2_FACTORY_ABI = [
  {
    type: "event",
    name: "PairCreated",
    inputs: [
      { name: "token0", type: "address", indexed: true },
      { name: "token1", type: "address", indexed: true },
      { name: "pair", type: "address", indexed: false },
      { name: "", type: "uint256", indexed: false },
    ],
  },
] as const;

export interface ParsedSwap {
  txHash: string;
  blockNumber: number;
  blockTime: Date;
  pairAddress: Address;
  tokenIn: { mint: Address; amount: bigint; decimals: number };
  tokenOut: { mint: Address; amount: bigint; decimals: number };
  walletAddress: Address;
}

const tokenMetaCache = new Map<string, { symbol: string; decimals: number }>();

export async function getTokenMetadata(address: Address): Promise<{ symbol: string; decimals: number }> {
  const key = address.toLowerCase();
  const cached = tokenMetaCache.get(key);
  if (cached) return cached;

  const client = getPublicClient();
  try {
    const [symbol, decimals] = await Promise.all([
      client.readContract({ address, abi: erc20Abi, functionName: "symbol" }),
      client.readContract({ address, abi: erc20Abi, functionName: "decimals" }),
    ]);
    const meta = { symbol: String(symbol), decimals: Number(decimals) };
    tokenMetaCache.set(key, meta);
    return meta;
  } catch {
    const fallback = { symbol: `${address.slice(2, 6).toUpperCase()}`, decimals: 18 };
    tokenMetaCache.set(key, fallback);
    return fallback;
  }
}

export function decodeSwapLog(log: Log): {
  amount0In: bigint;
  amount1In: bigint;
  amount0Out: bigint;
  amount1Out: bigint;
  to: Address;
} | null {
  if (log.topics.length < 3) return null;

  const data = log.data.slice(2);
  if (data.length < 256) return null;

  const amount0In = BigInt(`0x${data.slice(0, 64)}`);
  const amount1In = BigInt(`0x${data.slice(64, 128)}`);
  const amount0Out = BigInt(`0x${data.slice(128, 192)}`);
  const amount1Out = BigInt(`0x${data.slice(192, 256)}`);
  const to = `0x${log.topics[2]!.slice(26)}` as Address;

  return { amount0In, amount1In, amount0Out, amount1Out, to };
}

export async function parseSwapFromLog(
  log: Log,
  walletAddress: Address,
  blockTime: Date
): Promise<ParsedSwap | null> {
  const decoded = decodeSwapLog(log);
  if (!decoded) return null;

  const pairAddress = log.address as Address;
  const client = getPublicClient();

  const [token0, token1] = await Promise.all([
    client.readContract({ address: pairAddress, abi: UNISWAP_V2_PAIR_ABI, functionName: "token0" }),
    client.readContract({ address: pairAddress, abi: UNISWAP_V2_PAIR_ABI, functionName: "token1" }),
  ]);

  const [meta0, meta1] = await Promise.all([
    getTokenMetadata(token0),
    getTokenMetadata(token1),
  ]);

  let tokenIn: ParsedSwap["tokenIn"];
  let tokenOut: ParsedSwap["tokenOut"];

  if (decoded.amount0In > 0n && decoded.amount1Out > 0n) {
    tokenIn = { mint: token0, amount: decoded.amount0In, decimals: meta0.decimals };
    tokenOut = { mint: token1, amount: decoded.amount1Out, decimals: meta1.decimals };
  } else if (decoded.amount1In > 0n && decoded.amount0Out > 0n) {
    tokenIn = { mint: token1, amount: decoded.amount1In, decimals: meta1.decimals };
    tokenOut = { mint: token0, amount: decoded.amount0Out, decimals: meta0.decimals };
  } else {
    return null;
  }

  if (decoded.to.toLowerCase() !== walletAddress.toLowerCase()) {
    return null;
  }

  return {
    txHash: log.transactionHash!,
    blockNumber: Number(log.blockNumber),
    blockTime,
    pairAddress,
    tokenIn,
    tokenOut,
    walletAddress,
  };
}

export async function fetchSwapLogsForWallet(
  walletAddress: Address,
  fromBlock: bigint,
  toBlock: bigint
): Promise<Log[]> {
  const client = getPublicClient();

  const logs = await client.getLogs({
    event: UNISWAP_V2_PAIR_ABI[0],
    args: { to: walletAddress },
    fromBlock,
    toBlock,
  });

  return logs as Log[];
}

export async function fetchPairCreatedLogs(
  fromBlock: bigint,
  toBlock: bigint
): Promise<{ token0: Address; token1: Address; pair: Address; blockNumber: number; blockTime: Date }[]> {
  if (!CHAIN_CONFIG.dexFactoryAddress) return [];

  const client = getPublicClient();

  const logs = await client.getLogs({
    address: CHAIN_CONFIG.dexFactoryAddress,
    event: UNISWAP_V2_FACTORY_ABI[0],
    fromBlock,
    toBlock,
  });

  const results = [];
  for (const log of logs) {
    if (!log.blockNumber || !log.transactionHash || !log.args) continue;
    const args = log.args as unknown as { token0: Address; token1: Address; pair: Address };
    const block = await client.getBlock({ blockNumber: log.blockNumber });
    results.push({
      token0: args.token0,
      token1: args.token1,
      pair: args.pair,
      blockNumber: Number(log.blockNumber),
      blockTime: new Date(Number(block.timestamp) * 1000),
    });
  }

  return results;
}

export { UNISWAP_V2_FACTORY_ABI, UNISWAP_V2_PAIR_ABI, formatUnits };
