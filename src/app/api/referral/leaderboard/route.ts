import { NextResponse } from "next/server";
import { getReferralLeaderboard } from "@/lib/referral";
import { resolveTwitterAvatarUrl } from "@/lib/twitterAvatar";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Math.min(Number(searchParams.get("limit") ?? 100) || 100, 200);

  const entries = await getReferralLeaderboard(limit);

  return NextResponse.json({
    entries: entries.map((e) => ({
      ...e,
      avatarUrl: resolveTwitterAvatarUrl(e.username, e.avatarUrl),
    })),
  });
}
