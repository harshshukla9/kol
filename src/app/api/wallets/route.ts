import { NextResponse } from "next/server";
import { isAddress } from "viem";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Wallet } from "@/lib/models/Wallet";
import { Profile } from "@/lib/models/Profile";
import { syncReferralAddress } from "@/lib/referral";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const profileId = searchParams.get("profileId");

  await connectDB();

  const filter = profileId ? { profileId } : {};
  const wallets = await Wallet.find(filter).sort({ createdAt: -1 }).lean();

  return NextResponse.json({ wallets });
}

export async function POST(request: Request) {
  const session = await auth();
  const body = await request.json();
  const { profileId, address, verification } = body;

  if (!profileId || !address) {
    return NextResponse.json({ error: "profileId and address required" }, { status: 400 });
  }

  if (!isAddress(address)) {
    return NextResponse.json({ error: "Invalid EVM address" }, { status: 400 });
  }

  await connectDB();

  const profile = await Profile.findById(profileId);
  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const isOwner = session?.user?.profileId === profileId;
  const finalVerification = isOwner ? (verification ?? "pasted") : "pending";

  if (!isOwner && finalVerification !== "pending") {
    return NextResponse.json({ error: "Only profile owner can add verified wallets" }, { status: 403 });
  }

  const existing = await Wallet.findOne({ address: address.toLowerCase() });
  if (existing) {
    return NextResponse.json({ error: "Wallet already attached to a profile" }, { status: 409 });
  }

  const addedBy = session?.user?.profileId ?? profileId;

  const wallet = await Wallet.create({
    profileId,
    address: address.toLowerCase(),
    chain: "robinhood",
    verification: finalVerification,
    addedBy,
  });

  if (finalVerification !== "pending") {
    await syncReferralAddress(profileId).catch(() => {});
  }

  return NextResponse.json({ wallet }, { status: 201 });
}
