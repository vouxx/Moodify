"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/report", label: "취향 분석" },
  { href: "/diary", label: "음악 일기" },
];

export default function MyPageTabs() {
  const pathname = usePathname();

  return (
    <div className="flex gap-1 p-1 rounded-xl bg-lineblack mb-6 md:mb-8">
      {TABS.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`flex-1 text-center py-2 text-sm font-medium rounded-lg transition-colors ${
              active
                ? "bg-white/10 text-white"
                : "text-lightgray hover:text-white"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
