"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useSearch, addSearchHistory } from "@/lib/useSearch";
import SearchResults from "@/components/search/SearchResults";

function SearchPageContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";
  const { results, loading, search, debouncedSearch } = useSearch();

  useEffect(() => {
    if (q) {
      addSearchHistory(q);
      search(q);
    }
  }, [q, search]);

  return (
    <div className="pb-4">
      <h1 className="text-xl sm:text-2xl font-bold mb-1">
        {q ? `"${q}" 검색 결과` : "검색"}
      </h1>
      {!q && (
        <p className="text-sm text-lightgray mb-6">
          상단 검색바에서 곡, 아티스트, 앨범을 검색해보세요
        </p>
      )}
      <SearchResults results={results} loading={loading} />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-[40vh]">
        <div className="w-8 h-8 border-2 border-lightgray border-t-white rounded-full animate-spin" />
      </div>
    }>
      <SearchPageContent />
    </Suspense>
  );
}
