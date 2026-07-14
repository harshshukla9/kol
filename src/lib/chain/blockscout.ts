import { CHAIN_CONFIG } from "./config";

export interface BlockscoutTx {
  hash: string;
  blockNumber: string;
  timeStamp: string;
  from: string;
  to: string;
  value: string;
  input?: string;
  isError: string;
}

export interface BlockscoutTokenTx {
  hash: string;
  blockNumber: string;
  timeStamp: string;
  from: string;
  to: string;
  value: string;
  contractAddress: string;
  tokenSymbol: string;
  tokenDecimal: string;
}

async function blockscoutGet<T>(params: Record<string, string>): Promise<T[]> {
  const qs = new URLSearchParams({ ...params, apikey: "" });
  const url = `${CHAIN_CONFIG.explorerApiUrl}?${qs}`;
  const res = await fetch(url, { next: { revalidate: 0 } });
  const data = await res.json();
  if (!Array.isArray(data.result)) return [];
  return data.result as T[];
}

export async function fetchWalletTransactions(
  address: string
): Promise<BlockscoutTx[]> {
  const results: BlockscoutTx[] = [];
  let page = 1;
  const offset = 1000;

  while (page <= 20) {
    const batch = await blockscoutGet<BlockscoutTx>({
      module: "account",
      action: "txlist",
      address: address.toLowerCase(),
      startblock: "0",
      endblock: "99999999",
      page: String(page),
      offset: String(offset),
      sort: "asc",
    });
    if (batch.length === 0) break;
    results.push(...batch.filter((t) => t.isError === "0"));
    if (batch.length < offset) break;
    page++;
  }

  return results;
}

export async function fetchWalletTokenTransfers(
  address: string
): Promise<BlockscoutTokenTx[]> {
  const results: BlockscoutTokenTx[] = [];
  let page = 1;
  const offset = 1000;

  while (page <= 20) {
    const batch = await blockscoutGet<BlockscoutTokenTx>({
      module: "account",
      action: "tokentx",
      address: address.toLowerCase(),
      startblock: "0",
      endblock: "99999999",
      page: String(page),
      offset: String(offset),
      sort: "asc",
    });
    if (batch.length === 0) break;
    results.push(...batch);
    if (batch.length < offset) break;
    page++;
  }

  return results;
}
