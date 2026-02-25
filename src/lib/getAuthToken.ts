import { getServerSession } from "next-auth";
import { headers } from "next/headers";
import { authOptions } from "./auth";

interface AuthResult {
  accessToken: string;
  email: string;
  spotifyId: string;
  name: string;
}

/**
 * 세션(쿠키) 또는 Bearer 토큰에서 인증 정보를 추출
 * - 웹: NextAuth 세션 쿠키 사용
 * - 모바일: Authorization: Bearer <spotify_token> 사용
 */
export async function getAuthToken(): Promise<AuthResult | null> {
  // 1. 세션(쿠키) 확인
  const session = await getServerSession(authOptions);
  if (session?.accessToken) {
    return {
      accessToken: session.accessToken,
      email: session.user?.email ?? "",
      spotifyId: session.user?.id ?? "",
      name: session.user?.name ?? "",
    };
  }

  // 2. Bearer 토큰 fallback (모바일 앱용)
  const headersList = await headers();
  const authHeader = headersList.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const accessToken = authHeader.slice(7);
  if (!accessToken) return null;

  // Spotify /me 호출로 유저 정보 가져오기
  try {
    const res = await fetch("https://api.spotify.com/v1/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) return null;
    const user = await res.json();
    return {
      accessToken,
      email: user.email ?? "",
      spotifyId: user.id ?? "",
      name: user.display_name ?? "",
    };
  } catch {
    return null;
  }
}
