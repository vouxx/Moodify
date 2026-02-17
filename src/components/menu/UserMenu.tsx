'use client'
import { signOut } from "next-auth/react";
import { useState } from "react";
import { BiUser } from 'react-icons/bi';
import { RxTriangleDown, RxTriangleUp, RxExternalLink } from "react-icons/rx";

export default function UserMenu({ session }: { session: any }) {
  const [menuToggle, setMenuToggle] = useState(false);

  const menuHandler = () => {
    setMenuToggle(!menuToggle);
  };

  return (
    <div className="relative">
      <button
        onClick={menuHandler}
        className="flex items-center gap-2 h-8 pl-0.5 pr-2.5 rounded-full bg-lineblack hover:bg-border transition-colors cursor-pointer"
      >
        <div className="flex justify-center items-center w-7 h-7 rounded-full bg-white/10">
          <BiUser size='16' className='text-lightgray'/>
        </div>
        <span className="max-w-[100px] overflow-hidden whitespace-nowrap text-ellipsis text-sm text-white">
          {session.user?.name}
        </span>
        {menuToggle ? <RxTriangleUp size='14' className='text-lightgray'/> : <RxTriangleDown size='14' className='text-lightgray'/>}
      </button>

      <div className={`absolute right-0 top-11 w-[180px] p-1.5 glass-panel z-20 transition-all duration-200 ease-out origin-top-right ${menuToggle ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'}`}>
        <div className="px-3 py-2 mb-1 border-b border-white/10">
          <p className="text-sm text-white truncate">{session.user?.name}</p>
          <p className="text-xs text-lightgray truncate">{session.user?.email}</p>
        </div>
        <button
          onClick={() => signOut()}
          className="flex justify-between items-center w-full h-9 px-3 text-sm text-lightgray hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
        >
          로그아웃
          <RxExternalLink size='14'/>
        </button>
      </div>
    </div>
  );
}