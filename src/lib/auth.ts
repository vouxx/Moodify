import SpotifyProvider from "next-auth/providers/spotify";
import type { AuthOptions } from "next-auth";

export const authOptions: AuthOptions = {
  debug: false,
  providers: [
    SpotifyProvider({
      clientId: process.env.SPOTIFY_CLIENT_ID!,
      clientSecret: process.env.SPOTIFY_CLIENT_SECRET!,
      authorization: {
        params: {
          scope:
            "user-read-private user-read-email user-read-recently-played user-modify-playback-state user-read-playback-state streaming playlist-read-private playlist-modify-public playlist-modify-private user-library-read user-library-modify user-top-read",
        },
      },
    }),
  ],
  pages: {
    signIn: "/",
  },
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account) {
        token.accessToken = account.access_token;
        token.id = (profile as any)?.id;
        token.refreshToken = account.refresh_token;
        token.expires = Date.now() + 3600 * 1000;
      }

      if (Date.now() > (token.expires as number)) {
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 5000);

          const response = await fetch("https://accounts.spotify.com/api/token", {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              Authorization:
                "Basic " +
                Buffer.from(
                  process.env.SPOTIFY_CLIENT_ID +
                    ":" +
                    process.env.SPOTIFY_CLIENT_SECRET
                ).toString("base64"),
            },
            body: new URLSearchParams({
              grant_type: "refresh_token",
              refresh_token: token.refreshToken as string,
            }),
            signal: controller.signal,
          });
          clearTimeout(timeout);

          if (!response.ok) {
            console.error("[Auth] Token refresh failed:", response.status);
            return token;
          }

          const refreshed = await response.json();
          token.accessToken = refreshed.access_token;
          token.expires = Date.now() + 3600 * 1000;
          if (refreshed.refresh_token) {
            token.refreshToken = refreshed.refresh_token;
          }
        } catch (err) {
          console.error("[Auth] Token refresh error:", err);
          // 갱신 실패해도 기존 토큰으로 계속 진행 (페이지 로딩 차단 방지)
        }
      }

      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string;
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
};
