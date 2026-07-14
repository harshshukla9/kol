import { NextResponse } from "next/server";
import { importKolSheetFromFile } from "@/lib/kolSheetImport";
import path from "path";

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization");
  const secret = process.env.IMPORT_SECRET ?? process.env.CRON_SECRET;

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sheetPath =
    process.env.KOL_SHEET_PATH ??
    path.join(process.cwd(), "robinhood wallet-Sheet1.csv");

  try {
    const result = await importKolSheetFromFile(sheetPath);
    return NextResponse.json({ ok: true, sheetPath, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Import failed" },
      { status: 500 }
    );
  }
}
