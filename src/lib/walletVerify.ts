import { randomUUID } from "crypto";
import { verifyMessage, type Address } from "viem";
import { connectDB } from "./db";
import { VerificationChallenge } from "./models/VerificationChallenge";
import type { Types } from "mongoose";

const CHALLENGE_TTL_MS = 10 * 60 * 1000;

export function buildChallengeMessage(username: string, nonce: string, expiresAt: Date): string {
  return `Verify wallet ownership for @${username} — nonce: ${nonce} — expires: ${expiresAt.toISOString()}`;
}

export async function createVerificationChallenge(
  profileId: Types.ObjectId,
  address: string,
  username: string
): Promise<{ message: string; nonce: string; expiresAt: Date }> {
  await connectDB();

  const nonce = randomUUID();
  const expiresAt = new Date(Date.now() + CHALLENGE_TTL_MS);
  const message = buildChallengeMessage(username, nonce, expiresAt);

  await VerificationChallenge.deleteMany({ profileId, address: address.toLowerCase() });
  await VerificationChallenge.create({
    profileId,
    address: address.toLowerCase(),
    nonce,
    message,
    expiresAt,
  });

  return { message, nonce, expiresAt };
}

export async function verifyWalletSignature(
  address: string,
  signature: string,
  nonce: string
): Promise<{ valid: boolean; profileId?: Types.ObjectId; error?: string }> {
  await connectDB();

  const challenge = await VerificationChallenge.findOne({ nonce, address: address.toLowerCase() });
  if (!challenge) {
    return { valid: false, error: "Challenge not found or expired" };
  }

  if (challenge.expiresAt < new Date()) {
    await VerificationChallenge.deleteOne({ _id: challenge._id });
    return { valid: false, error: "Challenge expired" };
  }

  try {
    const valid = await verifyMessage({
      address: address as Address,
      message: challenge.message,
      signature: signature as `0x${string}`,
    });

    if (!valid) {
      return { valid: false, error: "Invalid signature" };
    }

    await VerificationChallenge.deleteOne({ _id: challenge._id });
    return { valid: true, profileId: challenge.profileId };
  } catch {
    return { valid: false, error: "Signature verification failed" };
  }
}
