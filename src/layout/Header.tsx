"use client";

import SignIn from '@/components/button/SignIn'
import { SlArrowLeft, SlArrowRight } from 'react-icons/sl'
import SearchBar from '@/components/search/SearchBar'
import ThemeToggle from '@/components/button/ThemeToggle'

export default function Header() {
  return (
    <div id='header' className='relative p-4 px-4 md:px-8 h-16 box-border flex flex-row items-center justify-between gap-2'>
      <div className='flex gap-2 md:gap-4 flex-shrink-0'>
        <a href={'#none'} title="뒤로 가기" className='hidden sm:flex justify-center items-center w-8 h-8 rounded-full bg-black/70'>
          <SlArrowLeft color='white' size={12}/>
        </a>
        <a href={'#none'} title="앞으로 가기" className='hidden sm:flex justify-center items-center w-8 h-8 rounded-full bg-black/70'>
          <SlArrowRight color='white' size={12}/>
        </a>
      </div>
      <SearchBar />
      <div className="flex-shrink-0 flex items-center gap-2">
        <ThemeToggle />
        <SignIn />
      </div>
    </div>
  )
}
