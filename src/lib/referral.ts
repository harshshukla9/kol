import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { connectDB } from "./db";
import { Profile, type IProfile } from "./models/Profile";
import { Referral } from "./models/Referral";
import { Wallet } from "./models/Wallet";
import { MOCK_REFERRAL_LEADERBOARD } from "./mockReferralLeaderboard";
import type { Types } from "mongoose";

export const REF_COOKIE = "kol_ref";
export const REF_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

/** Points for the n-th successful referral (1-based): 2, 4, 8, 16, … */
export function pointsForReferralIndex(n: number): number {
  if (n < 1) return 0;
  return 2 ** n;
}

function sanitizeCodePart(value: string): string {
  return value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
}

export function generateReferralCode(username: string): string {
  const prefix = sanitizeCodePart(username).slice(0, 4) || "HL";
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}${suffix}`;
}

export async function ensureReferralCode(profile: IProfile): Promise<string> {
  if (profile.referralCode) return profile.referralCode;

  for (let attempt = 0; attempt < 8; attempt++) {
    const code = generateReferralCode(profile.username);
    const clash = await Profile.findOne({ referralCode: code }).select("_id").lean();
    if (clash) continue;

    try {
      profile.referralCode = code;
      if (profile.referralPoints == null) profile.referralPoints = 0;
      if (profile.referralCount == null) profile.referralCount = 0;
      await profile.save();
      return code;
    } catch {
      // unique index race — retry
    }
  }

  // Absolute fallback
  const fallback = `HL${randomBytes(4).toString("hex").toUpperCase()}`;
  profile.referralCode = fallback;
  await profile.save();
  return fallback;
}

/** Sync primary wallet address onto the profile for referral identity. */
export async function syncReferralAddress(profileId: Types.ObjectId | string): Promise<string | null> {
  await connectDB();
  const wallet = await Wallet.findOne({
    profileId,
    verification: { $ne: "pending" },
  })
    .sort({ verifiedAt: -1, createdAt: 1 })
    .lean();

  const address = wallet?.address?.toLowerCase() ?? null;
  if (address) {
    await Profile.updateOne({ _id: profileId }, { $set: { referralAddress: address } });
  }
  return address;
}

export async function readReferralCodeFromCookie(): Promise<string | null> {
  try {
    const jar = await cookies();
    const value = jar.get(REF_COOKIE)?.value?.trim().toUpperCase();
    return value || null;
  } catch {
    return null;
  }
}

export interface ApplyReferralResult {
  ok: boolean;
  error?: string;
  pointsAwarded?: number;
  referralIndex?: number;
}

/**
 * Attribute a new user to a referrer. Only allowed once per referee.
 * Awards 2^n points where n is the referrer's next referral index.
 */
export async function applyReferral(params: {
  refereeProfileId: string;
  referralCode: string;
}): Promise<ApplyReferralResult> {
  await connectDB();

  const code = params.referralCode.trim().toUpperCase();
  if (!code) return { ok: false, error: "Missing referral code" };

  const referee = await Profile.findById(params.refereeProfileId);
  if (!referee) return { ok: false, error: "Profile not found" };

  if (referee.referredBy) {
    return { ok: false, error: "Already referred" };
  }

  // Real Twitter accounts only (skip pure sheet placeholders)
  if (referee.xId.startsWith("sheet:")) {
    return { ok: false, error: "Sign in with X to use referrals" };
  }

  const referrer = await Profile.findOne({ referralCode: code });
  if (!referrer) return { ok: false, error: "Invalid referral code" };

  if (referrer._id.toString() === referee._id.toString()) {
    return { ok: false, error: "Cannot refer yourself" };
  }

  const existingEvent = await Referral.findOne({ refereeId: referee._id });
  if (existingEvent) {
    return { ok: false, error: "Already referred" };
  }

  const address =
    referee.referralAddress ??
    (
      await Wallet.findOne({
        profileId: referee._id,
        verification: { $ne: "pending" },
      })
        .sort({ createdAt: 1 })
        .lean()
    )?.address;

  const referralIndex = (referrer.referralCount ?? 0) + 1;
  const pointsAwarded = pointsForReferralIndex(referralIndex);

  await Referral.create({
    referrerId: referrer._id,
    refereeId: referee._id,
    refereeXId: referee.xId,
    refereeAddress: address?.toLowerCase(),
    referralIndex,
    pointsAwarded,
  });

  await Profile.updateOne(
    { _id: referrer._id },
    {
      $inc: { referralPoints: pointsAwarded, referralCount: 1 },
    }
  );

  await Profile.updateOne(
    { _id: referee._id },
    {
      $set: {
        referredBy: referrer._id,
        referredAt: new Date(),
        ...(address ? { referralAddress: address.toLowerCase() } : {}),
      },
    }
  );

  return { ok: true, pointsAwarded, referralIndex };
}

export interface ReferralLeaderboardEntry {
  rank: number;
  username: string;
  displayName: string;
  avatarUrl: string;
  referralCode: string;
  referralPoints: number;
  referralCount: number;
  referralAddress?: string;
  xId: string;
}

export async function getReferralLeaderboard(limit = 100): Promise<ReferralLeaderboardEntry[]> {
  await connectDB();

  const profiles = await Profile.find({
    referralCount: { $gt: 0 },
  })
    .sort({ referralPoints: -1, referralCount: -1, createdAt: 1 })
    .limit(limit)
    .lean();

  const real: ReferralLeaderboardEntry[] = profiles.map((p, i) => ({
    rank: i + 1,
    username: p.username,
    displayName: p.displayName,
    avatarUrl: p.avatarUrl ?? "",
    referralCode: p.referralCode ?? "",
    referralPoints: p.referralPoints ?? 0,
    referralCount: p.referralCount ?? 0,
    referralAddress: p.referralAddress,
    xId: p.xId,
  }));

  const realNames = new Set(real.map((e) => e.username.toLowerCase()));
  const mocks: ReferralLeaderboardEntry[] = MOCK_REFERRAL_LEADERBOARD.filter(
    (m) => !realNames.has(m.username.toLowerCase())
  ).map((m) => ({
    rank: 0,
    username: m.username,
    displayName: m.displayName,
    avatarUrl: m.avatarUrl,
    referralCode: m.referralCode,
    referralPoints: m.referralPoints,
    referralCount: m.referralCount,
    referralAddress: m.referralAddress,
    xId: m.xId,
  }));

  return [...real, ...mocks]
    .sort((a, b) => {
      if (b.referralPoints !== a.referralPoints) return b.referralPoints - a.referralPoints;
      if (b.referralCount !== a.referralCount) return b.referralCount - a.referralCount;
      return a.username.localeCompare(b.username);
    })
    .slice(0, limit)
    .map((e, i) => ({ ...e, rank: i + 1 }));
}

export async function getProfileReferralStats(profileId: string) {
  await connectDB();
  const profile = await Profile.findById(profileId);
  if (!profile) return null;

  const code = await ensureReferralCode(profile);
  await syncReferralAddress(profile._id);

  const fresh = await Profile.findById(profileId).lean();
  if (!fresh) return null;

  const referrals = await Referral.find({ referrerId: profileId })
    .sort({ referralIndex: 1 })
    .lean();

  const refereeIds = referrals.map((r) => r.refereeId);
  const referees = await Profile.find({ _id: { $in: refereeIds } })
    .select("username displayName avatarUrl xId referralAddress")
    .lean();
  const refereeMap = new Map(referees.map((r) => [r._id.toString(), r]));

  let referredByUsername: string | null = null;
  if (fresh.referredBy) {
    const referrer = await Profile.findById(fresh.referredBy).select("username").lean();
    referredByUsername = referrer?.username ?? null;
  }

  return {
    profile: {
      username: fresh.username,
      displayName: fresh.displayName,
      avatarUrl: fresh.avatarUrl,
      xId: fresh.xId,
      referralCode: code,
      referralAddress: fresh.referralAddress ?? null,
      referralPoints: fresh.referralPoints ?? 0,
      referralCount: fresh.referralCount ?? 0,
      referredByUsername,
      referredAt: fresh.referredAt ?? null,
    },
    nextReferralPoints: pointsForReferralIndex((fresh.referralCount ?? 0) + 1),
    referrals: referrals.map((r) => {
      const ref = refereeMap.get(r.refereeId.toString());
      return {
        id: r._id.toString(),
        referralIndex: r.referralIndex,
        pointsAwarded: r.pointsAwarded,
        username: ref?.username ?? "unknown",
        displayName: ref?.displayName ?? "Unknown",
        avatarUrl: ref?.avatarUrl ?? "",
        xId: r.refereeXId,
        address: r.refereeAddress ?? ref?.referralAddress ?? null,
        createdAt: r.createdAt,
      };
    }),
  };
}
