export function CourseCardSkeleton() {
  return (
    <div className="bg-white dark:bg-black rounded-2xl border border-gray-100 dark:border-neutral-800 overflow-hidden animate-pulse">
      <div className="aspect-video bg-gray-200 dark:bg-neutral-900" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-gray-200 dark:bg-neutral-800 rounded w-full" />
        <div className="h-4 bg-gray-200 dark:bg-neutral-800 rounded w-3/4" />
        <div className="h-3 bg-gray-200 dark:bg-neutral-800 rounded w-1/2" />
        <div className="h-3 bg-gray-200 dark:bg-neutral-800 rounded w-1/3" />
        <div className="h-9 bg-gray-200 dark:bg-neutral-800 rounded-lg mt-4" />
      </div>
    </div>
  );
}

export function CourseGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <CourseCardSkeleton key={i} />
      ))}
    </div>
  );
}
