import Link from "next/link";
import MoodyAvatar from "@/components/common/MoodyAvatar";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
      <MoodyAvatar size="xl" className="mb-6 mx-auto" />
      <h1 className="text-2xl font-bold mb-2">여긴 아무것도 없어...</h1>
      <p className="text-lightgray text-sm mb-4">
        찾는 페이지가 없거나 주소가 바뀐 것 같아.
      </p>
      <Link
        href="/"
        className="px-6 py-2.5 rounded-full bg-accent text-white text-sm font-semibold hover:scale-105 transition-transform"
      >
        홈으로 가기
      </Link>
    </div>
  );
}
