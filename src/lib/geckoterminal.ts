/** GeckoTerminal (CoinGecko) helpers for Robinhood Chain */

export const GECKO_NETWORK = "robinhood" as const;

export type GeckoResource = "tokens" | "pools";

const HOOD_EMBED = {
  embed: "1",
  info: "1",
  swaps: "1",
  grayscale: "0",
  light_chart: "0",
  chart_type: "price",
  resolution: "15m",
  /** HoodKolScan black — no # */
  bg_color: "0A0C0A",
} as const;

function buildUrl(resource: GeckoResource, address: string, embed: boolean): string {
  const normalized = address.trim().toLowerCase();
  const base = `https://www.geckoterminal.com/${GECKO_NETWORK}/${resource}/${normalized}`;
  if (!embed) return base;

  const params = new URLSearchParams(HOOD_EMBED);
  return `${base}?${params.toString()}`;
}

/** Full GeckoTerminal page for a token contract */
export function geckoTokenUrl(tokenAddress: string): string {
  return buildUrl("tokens", tokenAddress, false);
}

/** Full GeckoTerminal page for a pool / pair */
export function geckoPoolUrl(poolAddress: string): string {
  return buildUrl("pools", poolAddress, false);
}

/**
 * Embeddable chart URL themed to HoodKolScan (dark bg).
 * Prefer pool when available — charts resolve better on pools.
 */
export function geckoEmbedUrl(
  address: string,
  resource: GeckoResource = "tokens"
): string {
  return buildUrl(resource, address, true);
}

export function robinhoodExplorerTokenUrl(tokenAddress: string): string {
  return `https://robinhoodchain.blockscout.com/token/${tokenAddress}`;
}
