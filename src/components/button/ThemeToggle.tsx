"use client";

import { MdDarkMode, MdLightMode } from "react-icons/md";
import { useTheme } from "@/lib/themeContext";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      title={theme === "dark" ? "라이트 모드" : "다크 모드"}
      className="flex items-center justify-center w-8 h-8 rounded-full bg-lineblack text-lightgray hover:text-white transition-colors"
    >
      {theme === "dark" ? <MdLightMode size={16} /> : <MdDarkMode size={16} />}
    </button>
  );
}
