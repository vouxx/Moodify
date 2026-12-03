import "next-auth";

declare module "next-auth" {
  interface Session {
    accessToken: string;
    /** 토큰 갱신 실패 시 설정됨 — 클라이언트에서 재로그인 유도에 사용 */
    error?: "RefreshAccessTokenError";
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    expires?: number;
    id?: string;
    error?: "RefreshAccessTokenError";
  }
}
