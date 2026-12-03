import { Inter } from "next/font/google";
import type { Metadata, Viewport } from 'next'
import "./globals.css";
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { APP_VERSION } from '@/lib/version';
import SessionProvider from '@/components/common/SessionProvider'
import SessionGuard from '@/components/common/SessionGuard'
import { PlayerProvider } from '@/lib/playerContext'
import LeftSide from "@/layout/LeftSide";
import Header from "@/layout/Header";
import dynamic from "next/dynamic";

const Player = dynamic(() => import("@/layout/Player"));
const RightSidePanel = dynamic(() => import("@/layout/RightSidePanel"));
const FullscreenPlayer = dynamic(() => import("@/components/fullscreen/FullscreenPlayer"));
const KeyboardShortcuts = dynamic(() => import("@/components/common/KeyboardShortcuts"));
const MobileNav = dynamic(() => import("@/components/mobile/MobileNav"));
const MiniPlayer = dynamic(() => import("@/components/mobile/MiniPlayer"));
const MobileExpandedPlayer = dynamic(() => import("@/components/mobile/MobileExpandedPlayer"));
const SmartContinueToast = dynamic(() => import("@/components/player/SmartContinueToast"));
const PlayerErrorToast = dynamic(() => import("@/components/player/PlayerErrorToast"));
const CooldownBanner = dynamic(() => import("@/components/common/CooldownBanner"));

import { SPLASH_STARTUP_IMAGES } from "@/lib/splashScreens";
import DynamicBackground from "@/components/common/DynamicBackground";
import { ToastProvider } from "@/components/common/Toast";
import { ThemeProvider } from "@/lib/themeContext";
import AppGate from "@/components/common/AppGate";
import ServiceWorkerRegister from "@/components/common/ServiceWorkerRegister";
import MobileBottomSpacer from "@/components/mobile/MobileBottomSpacer";
import MainContainer from "@/components/mobile/MainContainer";

export const metadata: Metadata = {
  title: 'Moodify | Feel the Music',
  description: '분위기, 날씨, 기분에 맞는 음악 추천 스트리밍',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Moodify',
    startupImage: SPLASH_STARTUP_IMAGES,
  },
  icons: {
    icon: '/icons/icon-192x192.png',
    apple: '/icons/apple-touch-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#c97282',
  width: 'device-width',
  initialScale: 1,
}

const inter = Inter({ subsets: ["latin"] });

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions);
  return (
    <html lang="ko" style={{ overflow: 'hidden', height: '100%', margin: 0 }}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{if(localStorage.getItem("moodify_theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}})()` }} />
        <link rel="preconnect" href="https://i.scdn.co" />
        <link rel="dns-prefetch" href="https://api.spotify.com" />
        <link rel="preconnect" href="https://sdk.scdn.co" />
      </head>
      <body className="text-white antialiased" style={{ overflow: 'hidden', height: '100%', margin: 0 }}>
        {/* 50분마다 세션 재조회 → 서버 jwt 콜백이 1시간짜리 Spotify 토큰을 만료 전에 갱신 */}
        <SessionProvider session={session} refetchInterval={50 * 60}>
          <SessionGuard />
          <AppGate>
          <PlayerProvider>
          <ThemeProvider>
          <ToastProvider>
            <MainContainer>
              <div className='flex flex-row flex-1 min-h-0'>
                {/* LeftSide - 태블릿 이상 */}
                <div className="hidden md:block mr-1.5">
                  <LeftSide />
                </div>
                {/* Main */}
                <DynamicBackground>
                  <Header />
                  <div className="px-4 md:px-8 py-4 pb-4 overflow-x-hidden overflow-y-auto overscroll-contain h-[calc(100%-48px)] md:h-[calc(100%-64px)] scrollbar-thin">
                    {children}
                    <MobileBottomSpacer />
                  </div>
                  <footer className="absolute bottom-0 left-0 right-0 text-center text-[10px] text-white/20 h-5 leading-5">
                    © 2026 zei. All rights reserved. · v{APP_VERSION}
                  </footer>
                </DynamicBackground>
                {/* RightSide - 데스크탑 이상, 토글 가능 */}
                <RightSidePanel />
              </div>
              <div className="hidden md:block">
                <Player />
              </div>
            </MainContainer>
            <MobileNav />
            <MiniPlayer />
            <MobileExpandedPlayer />
            <KeyboardShortcuts />
            <FullscreenPlayer />
            <SmartContinueToast />
            <PlayerErrorToast />
            <CooldownBanner />
          </ToastProvider>
          </ThemeProvider>
          </PlayerProvider>
          </AppGate>
        </SessionProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
