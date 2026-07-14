import { defineChain } from "viem";

export const robinhoodChain = defineChain({
  id: Number(process.env.CHAIN_ID ?? "4663"),
  name: "Robinhood Chain",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: {
      http: [process.env.CHAIN_RPC_URL ?? "https://rpc.mainnet.chain.robinhood.com"],
    },
    public: {
      http: [process.env.CHAIN_RPC_URL ?? "https://rpc.mainnet.chain.robinhood.com"],
    },
  },
  blockExplorers: {
    default: {
      name: "Robinhood Explorer",
      url: process.env.CHAIN_EXPLORER_URL ?? "https://robinhoodchain.blockscout.com",
    },
  },
});

// Canonical mainnet addresses — https://docs.robinhood.com/chain/contracts/
const MAINNET_WETH = "0x0Bd7D308f8E1639FAb988df18A8011f41EAcAD73" as const;
const MAINNET_USDG = "0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168" as const;
const MAINNET_V2_FACTORY = "0x8bcEaA40B9AcdfAedF85AdF4FF01F5Ad6517937f" as const;
const MAINNET_V2_ROUTER = "0x89e5DB8B5aA49aA85AC63f691524311AEB649eba" as const;
const MAINNET_V3_FACTORY = "0x1f7d7550B1b028f7571E69A784071F0205FD2EfA" as const;
const MAINNET_NOXA_FACTORY = "0xD9eC2db5f3D1b236843925949fe5bd8a3836FCcB" as const;
const MAINNET_UNIVERSAL_ROUTER = "0x8876789976decbfcbbbe364623c63652db8c0904" as const;

export const CHAIN_CONFIG = {
  chainId: robinhoodChain.id,
  rpcUrl: robinhoodChain.rpcUrls.default.http[0],
  explorerUrl: robinhoodChain.blockExplorers.default.url,
  explorerApiUrl:
    process.env.CHAIN_EXPLORER_API_URL ?? "https://robinhoodchain.blockscout.com/api",
  dexRouterAddress: (process.env.DEX_ROUTER_ADDRESS ?? MAINNET_V2_ROUTER) as `0x${string}`,
  dexFactoryAddress: (process.env.DEX_FACTORY_ADDRESS ?? MAINNET_V2_FACTORY) as `0x${string}`,
  v3FactoryAddress: (process.env.V3_FACTORY_ADDRESS ?? MAINNET_V3_FACTORY) as `0x${string}`,
  noxaLaunchFactory: (process.env.NOXA_LAUNCH_FACTORY ?? MAINNET_NOXA_FACTORY) as `0x${string}`,
  universalRouterAddress: (process.env.UNIVERSAL_ROUTER_ADDRESS ??
    MAINNET_UNIVERSAL_ROUTER) as `0x${string}`,
  wethAddress: (process.env.WETH_ADDRESS ?? MAINNET_WETH) as `0x${string}`,
  usdcAddress: (process.env.USDC_ADDRESS ?? MAINNET_USDG) as `0x${string}`,
  snipeWindowSeconds: Number(process.env.SNIPE_WINDOW_SECONDS ?? "300"),
  syncFromBlock: Number(process.env.SYNC_FROM_BLOCK ?? "5800000"),
};
