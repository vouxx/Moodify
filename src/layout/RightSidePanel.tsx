"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { usePlayer } from "@/lib/playerContext";
import RightSide from "./RightSide";

export default function RightSidePanel() {
  const { sidebarOpen, rightPanelTab, setRightPanelTab } = usePlayer();
  const pathname = usePathname();

  // 페이지 이동 시 분석 패널 자동 닫기
  useEffect(() => {
    if (rightPanelTab === "analysis") {
      setRightPanelTab("queue");
    }
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      className={`
        hidden lg:flex flex-col glass-panel
        transition-all duration-300 ease-in-out overflow-hidden
        ${sidebarOpen ? "w-[320px] min-w-[320px] opacity-100 ml-1.5" : "w-0 min-w-0 opacity-0 ml-0"}
      `}
    >
      {sidebarOpen && <RightSide />}
    </div>
  );
}
