import { CourseGridSkeleton } from "@/components/course-skeleton";
import { PageLoader } from "@/components/loading-spinner";

export default function CoursesLoading() {
  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <div className="h-6 bg-gray-200 dark:bg-neutral-800 rounded w-28 animate-pulse" />
        <div className="h-8 bg-gray-200 dark:bg-neutral-800 rounded-full w-20 animate-pulse" />
      </div>
      <PageLoader label="Loading courses…" className="pt-0 pb-5" />
      <CourseGridSkeleton count={8} />
    </section>
  );
}
