import { createPublicClient, http, type PublicClient } from "viem";
import { robinhoodChain } from "./config";

let client: PublicClient | null = null;

export function getPublicClient(): PublicClient {
  if (!client) {
    client = createPublicClient({
      chain: robinhoodChain,
      transport: http(robinhoodChain.rpcUrls.default.http[0]),
    });
  }
  return client;
}
