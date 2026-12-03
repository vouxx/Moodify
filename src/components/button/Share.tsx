"use client";

import { LuShare2 } from "react-icons/lu";
import { useToast } from "@/components/common/Toast";

interface Props {
  url: string;
  title: string;
  size?: number;
}

export default function ShareButton({ url, title, size = 16 }: Props) {
  const { showToast } = useToast();

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // 유저가 공유 취소
      }
    } else {
      try {
        await navigator.clipboard.writeText(url);
        showToast("링크가 복사되었습니다");
      } catch {
        showToast("복사에 실패했습니다");
      }
    }
  };

  return (
    <button
      onClick={handleShare}
      title="공유"
      aria-label="공유"
      className="text-lightgray hover:text-white transition-colors p-1"
    >
      <LuShare2 size={size} />
    </button>
  );
}
