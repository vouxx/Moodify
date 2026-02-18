"use client";

import { useRouter } from 'next/navigation'
import SignIn from '@/components/button/SignIn'
import { SlArrowLeft, SlArrowRight } from 'react-icons/sl'
import SearchBar from '@/components/search/SearchBar'
import ThemeToggle from '@/components/button/ThemeToggle'

export default function Header() {
  const router = useRouter();

  return (
    <div id='header' className='relative p-3 md:p-4 px-4 md:px-8 h-12 md:h-16 box-border flex flex-row items-center justify-between gap-2'>
      <div className='flex gap-2 md:gap-4 flex-shrink-0'>
        <button onClick={() => router.back()} title="뒤로 가기" className='hidden sm:flex justify-center items-center w-8 h-8 rounded-full bg-lineblack hover:bg-border transition-colors cursor-pointer'>
          <SlArrowLeft className="text-white" size={11}/>
        </button>
        <button onClick={() => router.forward()} title="앞으로 가기" className='hidden sm:flex justify-center items-center w-8 h-8 rounded-full bg-lineblack hover:bg-border transition-colors cursor-pointer'>
          <SlArrowRight className="text-white" size={11}/>
        </button>
      </div>
      <SearchBar />
      <div className="flex-shrink-0 flex items-center gap-2">
        <ThemeToggle />
        <SignIn />
      </div>
    </div>
  )
}
