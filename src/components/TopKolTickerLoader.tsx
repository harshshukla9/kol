import { TopKolTicker } from "./TopKolTicker";
import { getTopKolsByPnl } from "@/lib/topKols";

/** Server-only loader for the top-3 ticker (safe inside Suspense). */
export async function TopKolTickerLoader() {
  const topKols = await getTopKolsByPnl(3);
  return <TopKolTicker kols={topKols} />;
}
