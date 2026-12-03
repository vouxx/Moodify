import SpotifyProvider from "next-auth/providers/spotify";
import type { AuthOptions } from "next-auth";
import { createHash } from "crypto";

const DEFAULT_EXPIRES_IN_SEC = 3600;
const EXPIRY_MARGIN_MS = 60 * 1000;
const REFRESH_TIMEOUT_MS = 5000;
const REFRESH_FAILURE_BACKOFF_MS = 30 * 1000; // 일시적 실패
const REFRESH_REVOKED_BACKOFF_MS = 5 * 60 * 1000; // refresh token 폐기(4xx)
const REFRESH_STATE_MAX = 500;

interface RefreshedToken {
  accessToken: string;
  expires: number;
  refreshToken?: string;
}

// 라우트 핸들러의 getServerSession은 갱신된 JWT를 쿠키에 다시 쓰지 못할 수 있으므로,
// 같은 (만료된) 쿠키로 들어오는 요청들이 매번 Spotify 토큰 엔드포인트를 호출하지 않도록
// 갱신 결과·실패 시각·진행 중 요청을 프로세스 메모리에 보관한다.
// 키는 refresh token 원문이 아닌 SHA-256 해시. 서버리스에서는 인스턴스별 상태.
const refreshedTokens = new Map<string, RefreshedToken>();
const refreshRetryAt = new Map<string, number>();
const refreshInflight = new Map<string, Promise<RefreshedToken | null>>();

function capMap<V>(map: Map<string, V>) {
  if (map.size > REFRESH_STATE_MAX) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
}

async function refreshAccessToken(refreshToken: string): Promise<RefreshedToken | null> {
  const key = createHash("sha256").update(refreshToken).digest("hex");

  // 이미 갱신해 둔 토큰이 아직 유효하면 재사용
  const known = refreshedTokens.get(key);
  if (known) {
    if (Date.now() < known.expires - EXPIRY_MARGIN_MS) return known;
    refreshedTokens.delete(key);
  }

  // 직전 실패 후 대기 시간 동안은 토큰 엔드포인트를 다시 호출하지 않음
  const retryAt = refreshRetryAt.get(key);
  if (retryAt) {
    if (Date.now() < retryAt) return null;
    refreshRetryAt.delete(key);
  }

  const inflight = refreshInflight.get(key);
  if (inflight) return inflight;

  const promise = (async (): Promise<RefreshedToken | null> => {
    try {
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
          refresh_token: refreshToken,
        }),
        signal: AbortSignal.timeout(REFRESH_TIMEOUT_MS),
      });

      if (!response.ok) {
        console.error("[Auth] Token refresh failed:", response.status);
        const revoked = response.status >= 400 && response.status < 500 && response.status !== 429;
        refreshRetryAt.set(key, Date.now() + (revoked ? REFRESH_REVOKED_BACKOFF_MS : REFRESH_FAILURE_BACKOFF_MS));
        capMap(refreshRetryAt);
        return null;
      }

      const refreshed = await response.json();
      if (typeof refreshed?.access_token !== "string" || !refreshed.access_token) {
        refreshRetryAt.set(key, Date.now() + REFRESH_FAILURE_BACKOFF_MS);
        capMap(refreshRetryAt);
        return null;
      }

      const expiresInSec =
        typeof refreshed.expires_in === "number" && refreshed.expires_in > 0
          ? refreshed.expires_in
          : DEFAULT_EXPIRES_IN_SEC;
      const result: RefreshedToken = {
        accessToken: refreshed.access_token,
        expires: Date.now() + expiresInSec * 1000,
        refreshToken: typeof refreshed.refresh_token === "string" ? refreshed.refresh_token : undefined,
      };
      refreshedTokens.set(key, result);
      capMap(refreshedTokens);
      return result;
    } catch (err) {
      console.error("[Auth] Token refresh error:", (err as Error)?.name ?? "unknown");
      refreshRetryAt.set(key, Date.now() + REFRESH_FAILURE_BACKOFF_MS);
      capMap(refreshRetryAt);
      return null;
    } finally {
      refreshInflight.delete(key);
    }
  })();

  refreshInflight.set(key, promise);
  return promise;
}

export const authOptions: AuthOptions = {
  debug: false,
  providers: [
    SpotifyProvider({
      clientId: process.env.SPOTIFY_CLIENT_ID!,
      clientSecret: process.env.SPOTIFY_CLIENT_SECRET!,
      authorization: {
        params: {
          scope:
            "user-read-private user-read-email user-read-recently-played user-modify-playback-state user-read-playback-state streaming playlist-read-private playlist-modify-public playlist-modify-private user-top-read",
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
        // account.expires_at은 초 단위 epoch
        token.expires =
          typeof account.expires_at === "number"
            ? account.expires_at * 1000
            : Date.now() + DEFAULT_EXPIRES_IN_SEC * 1000;
        delete token.error;
        return token;
      }

      // 만료 60초 전부터 갱신 (요청 도중 만료되는 것 방지)
      if (Date.now() > (token.expires as number) - EXPIRY_MARGIN_MS) {
        const refreshToken = token.refreshToken;
        if (typeof refreshToken !== "string" || !refreshToken) {
          token.error = "RefreshAccessTokenError";
          return token;
        }

        const result = await refreshAccessToken(refreshToken);
        if (result) {
          token.accessToken = result.accessToken;
          token.expires = result.expires;
          if (result.refreshToken) token.refreshToken = result.refreshToken;
          delete token.error;
        } else {
          // 갱신 실패해도 기존 토큰으로 계속 진행 (페이지 로딩 차단 방지)
          // 클라이언트는 session.error를 보고 재로그인을 유도할 수 있다
          token.error = "RefreshAccessTokenError";
        }
      }

      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string;
      session.error = token.error;
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
};
