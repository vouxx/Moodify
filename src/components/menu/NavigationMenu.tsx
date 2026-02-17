"use client";

import Image from 'next/image';
import Link from "next/link";

import { MdHomeFilled, MdSearch, MdBarChart, MdPeople, MdAutoAwesome } from 'react-icons/md';
import Logo from "@/static/img/logo.svg";

export default function NavigationMenu({ collapsed }: { collapsed: boolean }) {
  return (
    <ul className={`text-left w-full rounded-lg bg-background ${collapsed ? 'p-2 pb-0' : 'p-3'}`}>
      {!collapsed && (
        <li>
          <div className="flex items-center mb-4">
            <Link href={'/'} className="block w-[130px]">
              <Image src={Logo} alt="LOGO" className="block w-full"/>
            </Link>
          </div>
        </li>
      )}
      <li className={collapsed ? '' : 'text-lightgray h-10 text-sm leading-10 mb-1.5'}>
        <Link href={'/'}>
          <span className={`flex flex-row items-center h-full text-[#b3b3b3] no-underline ${collapsed ? 'justify-center w-10 h-10 mx-auto hover:text-white transition-colors' : 'justify-start'}`}>
            <MdHomeFilled className="text-xl" />
            {!collapsed && <span className="ml-2 text-sm">홈</span>}
          </span>
        </Link>
      </li>
      <li className={collapsed ? '' : 'text-lightgray h-10 text-sm leading-10'}>
        <Link href={'/search'}>
          <span className={`flex flex-row items-center h-full text-[#b3b3b3] no-underline ${collapsed ? 'justify-center w-10 h-10 mx-auto hover:text-white transition-colors' : 'justify-start'}`}>
            <MdSearch className="text-xl" />
            {!collapsed && <span className="ml-2 text-sm">검색</span>}
          </span>
        </Link>
      </li>
      <li className={collapsed ? '' : 'text-lightgray h-10 text-sm leading-10'}>
        <Link href={'/for-you'}>
          <span className={`flex flex-row items-center h-full text-[#b3b3b3] no-underline ${collapsed ? 'justify-center w-10 h-10 mx-auto hover:text-white transition-colors' : 'justify-start'}`}>
            <MdAutoAwesome className="text-xl" />
            {!collapsed && <span className="ml-2 text-sm">나를 위한 추천</span>}
          </span>
        </Link>
      </li>
      <li className={collapsed ? '' : 'text-lightgray h-10 text-sm leading-10'}>
        <Link href={'/stats'}>
          <span className={`flex flex-row items-center h-full text-[#b3b3b3] no-underline ${collapsed ? 'justify-center w-10 h-10 mx-auto hover:text-white transition-colors' : 'justify-start'}`}>
            <MdBarChart className="text-xl" />
            {!collapsed && <span className="ml-2 text-sm">통계</span>}
          </span>
        </Link>
      </li>
      <li className={collapsed ? '' : 'text-lightgray h-10 text-sm leading-10'}>
        <Link href={'/listen-together'}>
          <span className={`flex flex-row items-center h-full text-[#b3b3b3] no-underline ${collapsed ? 'justify-center w-10 h-10 mx-auto hover:text-white transition-colors' : 'justify-start'}`}>
            <MdPeople className="text-xl" />
            {!collapsed && <span className="ml-2 text-sm">같이 듣기</span>}
          </span>
        </Link>
      </li>
    </ul>
  )
}
