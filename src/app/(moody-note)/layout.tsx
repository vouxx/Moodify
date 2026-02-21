"use client";

import { useSession } from "next-auth/react";
import MoodyMessage from "@/components/common/MoodyMessage";
import { useMoodyNickname } from "@/hooks/useMoodyNickname";
import { getReportGreeting } from "@/lib/moodyVoice";

export default function MoodyNoteLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const nickname = useMoodyNickname();
  const greeting = getReportGreeting(nickname);

  return (
    <div className="flex flex-col pb-4">
      <div className="shrink-0">
        {session && (
          <MoodyMessage message={greeting.message} sub={greeting.sub} size="lg" className="mb-6 md:mb-8" />
        )}
      </div>
      {children}
    </div>
  );
}
