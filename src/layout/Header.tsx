"use client";

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import SignIn from '@/components/button/SignIn'
import { SlArrowLeft, SlArrowRight } from 'react-icons/sl'
import { IoSearch } from 'react-icons/io5'
import SearchBar from '@/components/search/SearchBar'
import ThemeToggle from '@/components/button/ThemeToggle'

export default function Header() {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <div id='header' className='relative p-3 md:p-4 px-4 md:px-8 h-12 md:h-16 box-border flex flex-row items-center justify-between gap-2'>
      {searchOpen ? (
        /* 모바일 검색 열림: SearchBar가 전체 차지 */
        <SearchBar autoFocus onClose={() => setSearchOpen(false)} />
      ) : (
        <>
          {/* 왼쪽: 뒤로가기 + (모바일)검색아이콘 / (데스크탑)앞으로가기 */}
          <div className='flex gap-2 md:gap-4 flex-shrink-0 items-center'>
            <button onClick={() => router.back()} title="뒤로 가기" aria-label="뒤로 가기" className='flex justify-center items-center w-8 h-8 rounded-full bg-lineblack hover:bg-border transition-colors cursor-pointer'>
              <SlArrowLeft className="text-white" size={11}/>
            </button>
            <button onClick={() => router.forward()} title="앞으로 가기" aria-label="앞으로 가기" className='hidden sm:flex justify-center items-center w-8 h-8 rounded-full bg-lineblack hover:bg-border transition-colors cursor-pointer'>
              <SlArrowRight className="text-white" size={11}/>
            </button>
            {/* 모바일 검색 아이콘 */}
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="검색"
              className="sm:hidden flex justify-center items-center w-8 h-8 rounded-full bg-lineblack hover:bg-border transition-colors cursor-pointer"
            >
              <IoSearch className="text-white" size={14} />
            </button>
          </div>

          {/* 중앙: 데스크탑 검색바 */}
          <div className="hidden sm:block flex-1 max-w-[400px]">
            <SearchBar />
          </div>

          {/* 오른쪽: 다크모드 + 유저 */}
          <div className="flex-shrink-0 flex items-center gap-2">
            <ThemeToggle />
            <SignIn />
          </div>
        </>
      )}
    </div>
  )
}
