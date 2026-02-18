"use client";

import MoodyAvatar from "@/components/common/MoodyAvatar";

interface Props {
  message: string;
  sub?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  children?: React.ReactNode;
}

export default function MoodyMessage({ message, sub, size = "md", className = "", children }: Props) {
  const avatarSize = size === "lg" ? "lg" : size === "sm" ? "sm" : "md";

  return (
    <div className={`flex items-center gap-5 ${className}`}>
      <MoodyAvatar size={avatarSize} className="shrink-0" />
      <div className="flex-1 min-w-0">
        <p className={`font-bold ${size === "lg" ? "text-xl sm:text-2xl" : "text-lg"}`}>
          {message}
        </p>
        {sub && <p className="text-sm text-lightgray">{sub}</p>}
      </div>
      {children}
    </div>
  );
}
