import NextAuth from "next-auth";
import Twitter from "next-auth/providers/twitter";
import { connectDB } from "./db";
import { Profile } from "./models/Profile";
import {
  applyReferral,
  ensureReferralCode,
  readReferralCodeFromCookie,
  syncReferralAddress,
} from "./referral";

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  providers: [
    Twitter({
      clientId: process.env.AUTH_TWITTER_ID ?? process.env.TWITTER_CLIENT_ID!,
      clientSecret:
        process.env.AUTH_TWITTER_SECRET ?? process.env.TWITTER_CLIENT_SECRET!,
      authorization: {
        url: "https://x.com/i/oauth2/authorize",
        params: { scope: "users.read offline.access" },
      },
    }),
  ],
  callbacks: {
    async signIn({ user, profile }) {
      const twitterProfile = profile as {
        data?: { username?: string; profile_image_url?: string };
      } | null;

      const username =
        twitterProfile?.data?.username ??
        user.name?.replace("@", "") ??
        user.email?.split("@")[0];

      if (!user.id || !username) return false;

      await connectDB();

      const normalizedUsername = username.toLowerCase();

      const avatarUrl =
        twitterProfile?.data?.profile_image_url?.replace("_normal", "_400x400") ??
        user.image ??
        "";

      // Merge sheet-imported profile (created from KOL wallet CSV) with real OAuth login
      const sheetProfile = await Profile.findOne({
        username: normalizedUsername,
        xId: { $regex: /^sheet:/ },
      });

      let profileDoc = null;

      if (sheetProfile) {
        profileDoc = await Profile.findOneAndUpdate(
          { _id: sheetProfile._id },
          {
            $set: {
              xId: user.id,
              displayName: user.name ?? username,
              avatarUrl,
            },
          },
          { new: true }
        );
      } else {
        profileDoc = await Profile.findOneAndUpdate(
          { xId: user.id },
          {
            $setOnInsert: {
              xId: user.id,
              referralPoints: 0,
              referralCount: 0,
            },
            $set: {
              username: normalizedUsername,
              displayName: user.name ?? username,
              avatarUrl,
            },
          },
          { upsert: true, new: true }
        );
      }

      if (profileDoc) {
        if (profileDoc.referralPoints == null) profileDoc.referralPoints = 0;
        if (profileDoc.referralCount == null) profileDoc.referralCount = 0;
        await ensureReferralCode(profileDoc);
        await syncReferralAddress(profileDoc._id);

        // Apply pending referral cookie once the user is not already attributed
        if (!profileDoc.referredBy) {
          const refCode = await readReferralCodeFromCookie();
          if (refCode) {
            await applyReferral({
              refereeProfileId: profileDoc._id.toString(),
              referralCode: refCode,
            }).catch(() => {});
          }
        }
      }

      return true;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        await connectDB();
        let profile = await Profile.findOne({ xId: token.sub }).lean();
        if (!profile && token.username) {
          profile = await Profile.findOne({
            username: String(token.username).toLowerCase(),
          }).lean();
        }
        if (profile) {
          session.user.username = profile.username;
          session.user.profileId = profile._id.toString();
          session.user.referralCode = profile.referralCode;
          session.user.referralPoints = profile.referralPoints ?? 0;
        }
      }
      return session;
    },
    async jwt({ token, account, profile }) {
      if (account?.provider === "twitter" && profile) {
        const twitterProfile = profile as {
          data?: { username?: string };
        };
        token.username = twitterProfile.data?.username;
      }
      return token;
    },
  },
  pages: {
    signIn: "/",
  },
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
});
