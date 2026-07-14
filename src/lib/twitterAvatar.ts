import {
  resolveTwitterAvatarUrl,
  twitterAvatarFromHandle,
} from "./twitterAvatarUrl";

export { resolveTwitterAvatarUrl, twitterAvatarFromHandle };

/**
 * Optional: pull the real profile_image_url from Twitter API v2 when a bearer token is set.
 */
export async function fetchTwitterProfileAvatar(
  username: string
): Promise<{ avatarUrl: string; displayName?: string } | null> {
  const bearer = process.env.TWITTER_BEARER_TOKEN;
  if (!bearer) return null;

  const handle = username.replace(/^@/, "").trim();
  if (!handle) return null;

  try {
    const res = await fetch(
      `https://api.twitter.com/2/users/by/username/${encodeURIComponent(handle)}?user.fields=profile_image_url,name`,
      {
        headers: { Authorization: `Bearer ${bearer}` },
      }
    );
    if (!res.ok) return null;

    const json = (await res.json()) as {
      data?: { profile_image_url?: string; name?: string };
    };

    const raw = json.data?.profile_image_url;
    if (!raw) return null;

    return {
      avatarUrl: raw.replace("_normal.", "_400x400."),
      displayName: json.data?.name,
    };
  } catch {
    return null;
  }
}

/** Persist avatar URLs for profiles that are still missing one (e.g. old sheet imports). */
export async function backfillMissingAvatars(): Promise<number> {
  const { connectDB } = await import("./db");
  const { Profile } = await import("./models/Profile");
  await connectDB();

  const missing = await Profile.find({
    $or: [{ avatarUrl: "" }, { avatarUrl: { $exists: false } }, { avatarUrl: null }],
  }).limit(100);

  let updated = 0;
  for (const profile of missing) {
    const fetched = await fetchTwitterProfileAvatar(profile.username);
    const avatarUrl = fetched?.avatarUrl ?? twitterAvatarFromHandle(profile.username);
    const patch: { avatarUrl: string; displayName?: string } = { avatarUrl };
    if (
      fetched?.displayName &&
      (!profile.displayName ||
        profile.displayName === `@${profile.username}` ||
        profile.displayName === profile.username)
    ) {
      patch.displayName = fetched.displayName;
    }
    await Profile.updateOne({ _id: profile._id }, { $set: patch });
    updated++;
  }
  return updated;
}
