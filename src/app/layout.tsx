import { Inter } from "next/font/google";
import type { Metadata } from 'next'
import "./globals.css";
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import SessionProvider from '@/components/common/SessionProvider'
import { PlayerProvider } from '@/lib/playerContext'
import LeftSide from "@/layout/LeftSide";
import Header from "@/layout/Header";
import Player from "@/layout/Player";
import RightSidePanel from "@/layout/RightSidePanel";
import dynamic from "next/dynamic";

const FullscreenPlayer = dynamic(() => import("@/components/fullscreen/FullscreenPlayer"));
const KeyboardShortcuts = dynamic(() => import("@/components/common/KeyboardShortcuts"));
import DynamicBackground from "@/components/common/DynamicBackground";
import { ToastProvider } from "@/components/common/Toast";
import { ThemeProvider } from "@/lib/themeContext";
import LandingScreen from "@/components/common/LandingScreen";
import MobileNav from "@/components/mobile/MobileNav";
import MiniPlayer from "@/components/mobile/MiniPlayer";
import MobileBottomSpacer from "@/components/mobile/MobileBottomSpacer";
const MobileExpandedPlayer = dynamic(() => import("@/components/mobile/MobileExpandedPlayer"));

export const metadata: Metadata = {
  title: 'Moodify | Feel the Music',
  description: '분위기, 날씨, 기분에 맞는 음악 추천 스트리밍',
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
      <body className="text-white antialiased" style={{ overflow: 'hidden', height: '100%', margin: 0 }}>
        <SessionProvider session={session}>
          {session ? (
          <PlayerProvider>
          <ThemeProvider>
          <ToastProvider>
            <div className='fixed inset-0 flex flex-col overflow-hidden text-white gap-1.5 p-1.5 pb-[60px] md:pb-1.5'>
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
                </DynamicBackground>
                {/* RightSide - 데스크탑 이상, 토글 가능 */}
                <RightSidePanel />
              </div>
              <div className="hidden md:block">
                <Player />
              </div>
            </div>
            <MobileNav />
            <MiniPlayer />
            <MobileExpandedPlayer />
            <KeyboardShortcuts />
            <FullscreenPlayer />
          </ToastProvider>
          </ThemeProvider>
          </PlayerProvider>
          ) : (
          <LandingScreen />
          )}
        </SessionProvider>
      </body>
    </html>
  );
}
