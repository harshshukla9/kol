import { NextResponse } from "next/server";
import { isAddress } from "viem";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Profile } from "@/lib/models/Profile";
import { Wallet } from "@/lib/models/Wallet";
import { createVerificationChallenge, verifyWalletSignature } from "@/lib/walletVerify";
import { syncReferralAddress } from "@/lib/referral";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.profileId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { profileId, address, action, signature, nonce } = body;

  if (!profileId || !address || !action) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (!isAddress(address)) {
    return NextResponse.json({ error: "Invalid EVM address" }, { status: 400 });
  }

  if (session.user.profileId !== profileId) {
    return NextResponse.json({ error: "Can only verify wallets for your own profile" }, { status: 403 });
  }

  await connectDB();

  const profile = await Profile.findById(profileId);
  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  if (action === "request") {
    const challenge = await createVerificationChallenge(
      profile._id,
      address,
      profile.username
    );
    return NextResponse.json(challenge);
  }

  if (action === "verify") {
    if (!signature || !nonce) {
      return NextResponse.json({ error: "signature and nonce required" }, { status: 400 });
    }

    const result = await verifyWalletSignature(address, signature, nonce);
    if (!result.valid) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const existing = await Wallet.findOne({ address: address.toLowerCase() });
    if (existing && existing.profileId.toString() !== profileId) {
      return NextResponse.json({ error: "Wallet already attached to another profile" }, { status: 409 });
    }

    const wallet = await Wallet.findOneAndUpdate(
      { address: address.toLowerCase(), profileId },
      {
        $set: {
          verification: "verified",
          signature,
          nonce,
          verifiedAt: new Date(),
          addedBy: profile._id,
        },
        $setOnInsert: {
          profileId: profile._id,
          address: address.toLowerCase(),
          chain: "robinhood",
        },
      },
      { upsert: true, new: true }
    );

    await syncReferralAddress(profileId).catch(() => {});

    return NextResponse.json({ wallet });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
