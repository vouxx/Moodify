'use client'
import { signIn, useSession } from "next-auth/react";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { BiUser } from "react-icons/bi";
import { RxTriangleDown, RxTriangleUp } from "react-icons/rx";
import { MdLogin, MdInfoOutline } from "react-icons/md";
import UserMenu from "../menu/UserMenu";

export default function SignIn() {
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // 외부 클릭 시 메뉴 닫기
  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  if (session) {
    return <UserMenu session={session} />;
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="계정 메뉴"
        aria-expanded={menuOpen}
        className="flex justify-center items-center w-8 h-8 rounded-full bg-lineblack hover:bg-border transition-colors cursor-pointer"
      >
        <BiUser size="16" className="text-lightgray" />
      </button>

      <div
        className={`absolute right-0 top-11 w-[180px] p-1.5 glass-panel z-20 transition-all duration-200 ease-out origin-top-right ${
          menuOpen
            ? "opacity-100 scale-100 pointer-events-auto"
            : "opacity-0 scale-95 pointer-events-none"
        }`}
      >
        <button
          onClick={() => {
            setMenuOpen(false);
            signIn("spotify");
          }}
          className="flex items-center gap-2.5 w-full h-9 px-3 text-sm text-lightgray hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
        >
          <MdLogin size={16} />
          로그인
        </button>
        <button
          onClick={() => {
            setMenuOpen(false);
            router.push("/about");
          }}
          className="flex items-center gap-2.5 w-full h-9 px-3 text-sm text-lightgray hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
        >
          <MdInfoOutline size={16} />
          About
        </button>
      </div>
    </div>
  );
}
