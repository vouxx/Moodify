export default function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse bg-white/5 rounded ${className}`} />;
}

export function AlbumSkeleton() {
  return (
    <div className="pb-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 mb-8">
        <Skeleton className="w-40 h-40 sm:w-[232px] sm:h-[232px] rounded-lg shrink-0" />
        <div className="flex flex-col gap-3 w-full">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      </div>
      {/* Action bar */}
      <div className="flex items-center gap-4 mb-6">
        <Skeleton className="w-14 h-14 rounded-full" />
        <Skeleton className="w-7 h-7 rounded" />
      </div>
      {/* Track rows */}
      <div className="space-y-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="grid grid-cols-[32px_1fr_60px] items-center gap-3 px-3 py-2">
            <Skeleton className="h-4 w-5 mx-auto" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </div>
            <Skeleton className="h-3 w-10 ml-auto" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ArtistSkeleton() {
  return (
    <div className="pb-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 mb-8">
        <Skeleton className="w-40 h-40 sm:w-[232px] sm:h-[232px] rounded-full shrink-0" />
        <div className="flex flex-col gap-3 w-full">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-1/4" />
        </div>
      </div>
      {/* Top tracks */}
      <Skeleton className="h-6 w-12 mb-4" />
      <div className="space-y-2 mb-8">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="grid grid-cols-[32px_40px_1fr_60px] items-center gap-3 px-3 py-2">
            <Skeleton className="h-4 w-5 mx-auto" />
            <Skeleton className="w-10 h-10 rounded" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </div>
            <Skeleton className="h-3 w-10 ml-auto" />
          </div>
        ))}
      </div>
      {/* Album grid */}
      <Skeleton className="h-6 w-24 mb-4" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="aspect-square w-full rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function PlaylistSkeleton() {
  return (
    <div className="pb-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 mb-8">
        <Skeleton className="w-40 h-40 sm:w-[232px] sm:h-[232px] rounded-lg shrink-0" />
        <div className="flex flex-col gap-3 w-full">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-1/4" />
        </div>
      </div>
      {/* Action bar */}
      <div className="flex items-center gap-4 mb-6">
        <Skeleton className="w-14 h-14 rounded-full" />
        <Skeleton className="w-7 h-7 rounded" />
      </div>
      {/* Track rows */}
      <div className="space-y-2">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="grid grid-cols-[32px_40px_1fr_60px] items-center gap-3 px-3 py-2">
            <Skeleton className="h-4 w-5 mx-auto" />
            <Skeleton className="w-10 h-10 rounded" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </div>
            <Skeleton className="h-3 w-10 ml-auto" />
          </div>
        ))}
      </div>
    </div>
  );
}
