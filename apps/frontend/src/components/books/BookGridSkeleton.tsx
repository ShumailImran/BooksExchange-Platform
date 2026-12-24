export function BookGridSkeleton() {
  return (
    <div className="min-h-screen bg-paper py-8 sm:py-10">
      <div className="wrap max-w-[1180px]">
        {/* Breadcrumb Skeleton */}
        <div className="h-4 bg-paper-dark/60 rounded w-32 mb-6 animate-pulse" />

        {/* Hero Skeleton */}
        <div className="pb-8 sm:pb-10 space-y-3">
          <div className="h-4 bg-moss/20 rounded w-44 animate-pulse" />
          <div className="h-10 bg-paper-dark/80 rounded w-72 sm:w-96 animate-pulse" />
          <div className="h-5 bg-paper-dark/50 rounded w-full max-w-xl animate-pulse" />
        </div>

        {/* 2-column Discovery Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-[250px_minmax(0,1fr)] gap-8 lg:gap-10 items-start">
          {/* Sidebar Skeleton */}
          <div className="bg-paper-card border border-paper-line rounded-lg p-5 h-96 animate-pulse" />

          {/* Catalog Grid Skeleton */}
          <div className="space-y-6">
            <div className="h-12 bg-paper-card border border-paper-line rounded-[3px] animate-pulse" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-5">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-paper-card border border-paper-line rounded-[2px] aspect-[2/3] animate-pulse p-4 flex flex-col justify-between"
                >
                  <div className="w-full h-2/3 bg-paper-dark/60 rounded-sm" />
                  <div className="space-y-2 pt-4">
                    <div className="h-3.5 bg-paper-dark/60 rounded w-3/4" />
                    <div className="h-2.5 bg-paper-dark/40 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
