import {
  decodeEventLog,
  type Address,
  type Hash,
  type TransactionReceipt,
} from "viem";
import { getPublicClient } from "./viemClient";
import { getTokenMetadata, formatUnits } from "./parseSwapLogs";
import { CHAIN_CONFIG } from "./config";

export const UNISWAP_V3_POOL_ABI = [
  {
    type: "event",
    name: "Swap",
    inputs: [
      { name: "sender", type: "address", indexed: true },
      { name: "recipient", type: "address", indexed: true },
      { name: "amount0", type: "int256", indexed: false },
      { name: "amount1", type: "int256", indexed: false },
      { name: "sqrtPriceX96", type: "uint160", indexed: false },
      { name: "liquidity", type: "uint128", indexed: false },
      { name: "tick", type: "int24", indexed: false },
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

const V3_SWAP_TOPIC =
  "0xc42079f94a6350d7e6235f29174924f928cc2ac818eb64fed8004e115fbcca67";

const NOXA_TOKEN_LAUNCHED_ABI = [
  {
    type: "event",
    name: "TokenLaunched",
    inputs: [
      { name: "token", type: "address", indexed: true },
      { name: "deployer", type: "address", indexed: true },
      { name: "dexFactory", type: "address", indexed: true },
      { name: "pairToken", type: "address", indexed: false },
      { name: "pool", type: "address", indexed: false },
      { name: "dexId", type: "uint256", indexed: false },
      { name: "launchConfigId", type: "uint256", indexed: false },
      { name: "positionId", type: "uint256", indexed: false },
      { name: "restrictionsEndBlock", type: "uint256", indexed: false },
      { name: "initialBuyAmount", type: "uint256", indexed: false },
    ],
  },
] as const;

export interface ParsedV3Swap {
  txHash: Hash;
  blockNumber: number;
  blockTime: Date;
  poolAddress: Address;
  walletAddress: Address;
  tokenIn: { mint: Address; amount: bigint; decimals: number };
  tokenOut: { mint: Address; amount: bigint; decimals: number };
  type: "buy" | "sell";
}

const poolTokenCache = new Map<string, { token0: Address; token1: Address }>();

async function getPoolTokens(pool: Address): Promise<{ token0: Address; token1: Address }> {
  const key = pool.toLowerCase();
  const cached = poolTokenCache.get(key);
  if (cached) return cached;

  const client = getPublicClient();
  const [token0, token1] = await Promise.all([
    client.readContract({ address: pool, abi: UNISWAP_V3_POOL_ABI, functionName: "token0" }),
    client.readContract({ address: pool, abi: UNISWAP_V3_POOL_ABI, functionName: "token1" }),
  ]);
  const result = { token0, token1 };
  poolTokenCache.set(key, result);
  return result;
}

function isQuoteToken(address: Address): boolean {
  const lower = address.toLowerCase();
  return (
    lower === CHAIN_CONFIG.wethAddress?.toLowerCase() ||
    lower === CHAIN_CONFIG.usdcAddress?.toLowerCase()
  );
}

export async function parseV3SwapsFromReceipt(
  receipt: TransactionReceipt,
  walletAddress: Address,
  blockTime: Date
): Promise<ParsedV3Swap[]> {
  const wallet = walletAddress.toLowerCase();
  const swaps: ParsedV3Swap[] = [];

  for (const log of receipt.logs) {
    if (log.topics[0] !== V3_SWAP_TOPIC) continue;

    try {
      const decoded = decodeEventLog({
        abi: UNISWAP_V3_POOL_ABI,
        data: log.data,
        topics: log.topics,
      });

      const args = decoded.args as {
        sender: Address;
        recipient: Address;
        amount0: bigint;
        amount1: bigint;
      };

      const recipient = args.recipient.toLowerCase();
      const sender = args.sender.toLowerCase();

      if (recipient !== wallet && sender !== wallet) continue;

      const { token0, token1 } = await getPoolTokens(log.address as Address);
      const [meta0, meta1] = await Promise.all([
        getTokenMetadata(token0),
        getTokenMetadata(token1),
      ]);

      let tokenInMint: Address;
      let tokenOutMint: Address;
      let amountIn: bigint;
      let amountOut: bigint;
      let inDecimals: number;
      let outDecimals: number;

      // Positive = into pool (user pays), Negative = out of pool (user receives)
      if (args.amount0 > 0n && args.amount1 < 0n) {
        tokenInMint = token0;
        tokenOutMint = token1;
        amountIn = args.amount0;
        amountOut = -args.amount1;
        inDecimals = meta0.decimals;
        outDecimals = meta1.decimals;
      } else if (args.amount1 > 0n && args.amount0 < 0n) {
        tokenInMint = token1;
        tokenOutMint = token0;
        amountIn = args.amount1;
        amountOut = -args.amount0;
        inDecimals = meta1.decimals;
        outDecimals = meta0.decimals;
      } else {
        continue;
      }

      const inIsQuote = isQuoteToken(tokenInMint);
      const outIsQuote = isQuoteToken(tokenOutMint);

      let type: "buy" | "sell" | null = null;
      if (inIsQuote && !outIsQuote) type = "buy";
      else if (!inIsQuote && outIsQuote) type = "sell";
      else continue;

      swaps.push({
        txHash: receipt.transactionHash,
        blockNumber: Number(receipt.blockNumber),
        blockTime,
        poolAddress: log.address as Address,
        walletAddress,
        tokenIn: { mint: tokenInMint, amount: amountIn, decimals: inDecimals },
        tokenOut: { mint: tokenOutMint, amount: amountOut, decimals: outDecimals },
        type,
      });
    } catch {
      continue;
    }
  }

  return swaps;
}

export async function fetchNoxaLaunchLogs(
  fromBlock: bigint,
  toBlock: bigint
): Promise<
  {
    token: Address;
    pool: Address;
    pairToken: Address;
    deployer: Address;
    blockNumber: number;
    blockTime: Date;
    txHash: Hash;
  }[]
> {
  if (!CHAIN_CONFIG.noxaLaunchFactory) return [];

  const client = getPublicClient();
  const CHUNK = 2000n;
  const results = [];

  for (let start = fromBlock; start <= toBlock; start += CHUNK) {
    const end = start + CHUNK - 1n > toBlock ? toBlock : start + CHUNK - 1n;
    try {
      const logs = await client.getLogs({
        address: CHAIN_CONFIG.noxaLaunchFactory,
        event: NOXA_TOKEN_LAUNCHED_ABI[0],
        fromBlock: start,
        toBlock: end,
      });

      for (const log of logs) {
        if (!log.blockNumber || !log.transactionHash || !log.args) continue;
        const args = log.args as unknown as {
          token: Address;
          deployer: Address;
          pairToken: Address;
          pool: Address;
        };
        const block = await client.getBlock({ blockNumber: log.blockNumber });
        results.push({
          token: args.token,
          pool: args.pool,
          pairToken: args.pairToken,
          deployer: args.deployer,
          blockNumber: Number(log.blockNumber),
          blockTime: new Date(Number(block.timestamp) * 1000),
          txHash: log.transactionHash,
        });
      }
    } catch {
      continue;
    }
  }

  return results;
}

export { formatUnits };
