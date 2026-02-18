"use client";

import Image from 'next/image';
import Link from "next/link";
import { usePathname } from "next/navigation";

import { MdHomeFilled, MdSearch, MdPeople, MdAutoAwesome, MdInsights } from 'react-icons/md';
import Logo from "@/static/img/logo.svg";

const NAV_ITEMS = [
  { href: "/", icon: MdHomeFilled, label: "홈" },
  { href: "/search", icon: MdSearch, label: "검색" },
  { href: "/for-you", icon: MdAutoAwesome, label: "Moody Pick" },
  { href: "/report", icon: MdInsights, label: "내 취향 분석" },
  { href: "/listen-together", icon: MdPeople, label: "같이 듣기" },
];

export default function NavigationMenu({ collapsed }: { collapsed: boolean }) {
  const pathname = usePathname();

  return (
    <ul className={`text-left w-full ${collapsed ? 'px-2 pt-3 pb-0' : 'p-2 pb-0'}`}>
      <li>
        <div className={`flex items-center ${collapsed ? 'justify-center mb-3' : 'mb-4'}`}>
          <Link href={'/'} className="flex items-center gap-2">
            <Image src={Logo} alt="Moodify" width={32} height={32} className="shrink-0" />
            {!collapsed && (
              <span className="text-xl font-bold bg-gradient-to-r from-[#F7CAC9] via-[#c97282] to-[#92A8D1] bg-clip-text text-transparent translate-y-[2px]">
                Moodify
              </span>
            )}
          </Link>
        </div>
      </li>
      {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
        const active = pathname === href;
        return (
          <li key={href} className={collapsed ? 'mb-1' : 'h-10 text-sm leading-10 mb-0.5'}>
            <Link href={href}>
              <span className={`flex flex-row items-center no-underline rounded-lg transition-all ${
                collapsed
                  ? `justify-center w-10 h-10 mx-auto ${active ? 'text-white bg-accent/20' : 'text-lightgray hover:text-white hover:bg-white/5'}`
                  : `h-full justify-start px-2 ${active ? 'text-white bg-white/5' : 'text-lightgray hover:text-white hover:bg-white/5'}`
              }`}>
                <Icon className="text-xl" />
                {!collapsed && <span className="ml-2 text-sm">{label}</span>}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  )
}
