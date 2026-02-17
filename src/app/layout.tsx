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
    <html lang="ko">
      <body className="text-white antialiased">
        <SessionProvider session={session}>
          {session ? (
          <PlayerProvider>
          <ThemeProvider>
          <ToastProvider>
            <div className='flex flex-col w-screen h-screen overflow-hidden text-white gap-1.5 p-1.5'>
              <div className='flex flex-row flex-1 min-h-0'>
                {/* LeftSide - 태블릿 이상 */}
                <div className="hidden md:block mr-1.5">
                  <LeftSide />
                </div>
                {/* Main */}
                <DynamicBackground>
                  <Header />
                  <div className="px-4 md:px-8 py-4 overflow-y-auto h-[calc(100%-64px)] scrollbar-thin">
                    {children}
                  </div>
                </DynamicBackground>
                {/* RightSide - 데스크탑 이상, 토글 가능 */}
                <RightSidePanel />
              </div>
              <Player />
            </div>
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
