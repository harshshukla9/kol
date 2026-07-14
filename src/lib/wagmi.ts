import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { robinhoodChain } from "./chain/config";

export const wagmiConfig = getDefaultConfig({
  appName: "HoodKolScan",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? "00000000000000000000000000000000",
  chains: [robinhoodChain],
  ssr: true,
});
