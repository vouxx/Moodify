"use client";

import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import MoodyMessage from "@/components/common/MoodyMessage";
import MyPageTabs from "@/components/common/MyPageTabs";
import { useMoodyNickname } from "@/hooks/useMoodyNickname";
import { getReportGreeting, getDiaryGreeting } from "@/lib/moodyVoice";

export default function MoodyNoteLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const nickname = useMoodyNickname();
  const pathname = usePathname();
  const greeting = pathname === "/diary" ? getDiaryGreeting(nickname) : getReportGreeting(nickname);
  const isDiary = pathname === "/diary";

  return (
    <div className={`flex flex-col ${isDiary ? "md:h-full" : "pb-4"}`}>
      <div className="shrink-0">
        {session && (
          <>
            <MoodyMessage message={greeting.message} sub={greeting.sub} size="lg" className="mb-6 md:mb-8" />
            <MyPageTabs />
          </>
        )}
      </div>
      <div className={isDiary ? "md:flex-1 md:min-h-0" : ""}>
        {children}
      </div>
    </div>
  );
}
