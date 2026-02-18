"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MdHomeFilled, MdSearch, MdAutoAwesome, MdPerson, MdQueueMusic } from "react-icons/md";
import { usePlayer } from "@/lib/playerContext";
import { useState } from "react";
import MobileLibrary from "./MobileLibrary";

const NAV_ITEMS = [
  { href: "/", icon: MdHomeFilled, label: "홈" },
  { href: "/search", icon: MdSearch, label: "검색" },
  { href: "/for-you", icon: MdAutoAwesome, label: "Pick" },
  { href: "/report", icon: MdPerson, label: "노트" },
];

export default function MobileNav() {
  const pathname = usePathname();
  const { queue } = usePlayer();
  const [showLibrary, setShowLibrary] = useState(false);

  return (
    <>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface backdrop-blur-[40px] saturate-[1.8] border-t border-glass-border">
        <div className="flex items-center justify-around h-14 px-2">
          {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
            const active = href === "/report" ? pathname === "/report" || pathname === "/diary" : pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-1 transition-colors ${
                  active ? "text-accent" : "text-lightgray"
                }`}
              >
                <Icon size={22} />
                <span className="text-[10px]">{label}</span>
              </Link>
            );
          })}
          <button
            onClick={() => setShowLibrary(true)}
            className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-1 transition-colors ${
              showLibrary ? "text-accent" : "text-lightgray"
            }`}
          >
            <MdQueueMusic size={22} />
            <span className="text-[10px]">보관함</span>
          </button>
        </div>
      </nav>

      <MobileLibrary open={showLibrary} onClose={() => setShowLibrary(false)} />
    </>
  );
}
