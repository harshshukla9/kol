import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Wallet } from "@/lib/models/Wallet";
import { syncWallet } from "@/lib/chain/pnlEngine";

const MANUAL_SYNC_COOLDOWN_MS = 5 * 60 * 1000;

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const { id } = await params;

  await connectDB();

  const wallet = await Wallet.findById(id);
  if (!wallet) {
    return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
  }

  if (session?.user?.profileId !== wallet.profileId.toString()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  if (
    wallet.lastManualSyncAt &&
    Date.now() - wallet.lastManualSyncAt.getTime() < MANUAL_SYNC_COOLDOWN_MS
  ) {
    const waitSecs = Math.ceil(
      (MANUAL_SYNC_COOLDOWN_MS - (Date.now() - wallet.lastManualSyncAt.getTime())) / 1000
    );
    return NextResponse.json(
      { error: `Rate limited. Try again in ${waitSecs}s` },
      { status: 429 }
    );
  }

  wallet.lastManualSyncAt = new Date();
  await wallet.save();

  const result = await syncWallet(id);
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  return NextResponse.json({ synced: result.synced });
}
