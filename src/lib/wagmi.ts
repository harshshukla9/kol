import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { robinhoodChain } from "./chain/config";

export const wagmiConfig = getDefaultConfig({
  appName: "KOL Wallet PnL Mapper",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? "00000000000000000000000000000000",
  chains: [robinhoodChain],
  ssr: true,
});
