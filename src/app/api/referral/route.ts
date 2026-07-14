import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  applyReferral,
  getProfileReferralStats,
  REF_COOKIE,
  REF_COOKIE_MAX_AGE,
} from "@/lib/referral";

/** GET — current user's referral profile + history */
export async function GET() {
  const session = await auth();
  if (!session?.user?.profileId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const stats = await getProfileReferralStats(session.user.profileId);
  if (!stats) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  return NextResponse.json(stats);
}

/** POST — manually apply a referral code (if not yet referred) */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.profileId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const referralCode = String(body.referralCode ?? "").trim().toUpperCase();
  if (!referralCode) {
    return NextResponse.json({ error: "referralCode required" }, { status: 400 });
  }

  const result = await applyReferral({
    refereeProfileId: session.user.profileId,
    referralCode,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error ?? "Failed" }, { status: 400 });
  }

  const response = NextResponse.json(result);
  response.cookies.set(REF_COOKIE, referralCode, {
    path: "/",
    maxAge: REF_COOKIE_MAX_AGE,
    sameSite: "lax",
  });
  return response;
}
