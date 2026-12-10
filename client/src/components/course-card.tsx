import Image from "next/image";
import Link from "next/link";
import type { Course } from "@/types";

interface CourseCardProps {
  course: Course;
  priority?: boolean;
}

const LEVEL_STYLES: Record<string, string> = {
  BEGINNER: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  INTERMEDIATE: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  ADVANCED: "bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300",
};

const LEVEL_LABELS: Record<string, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

export function CourseCard({ course, priority = false }: CourseCardProps) {
  const originalPrice = parseFloat(course.price);
  const discountedPrice =
    course.discountPercent != null
      ? originalPrice * (1 - course.discountPercent / 100)
      : null;
  const isFree = originalPrice === 0 || discountedPrice === 0;

  return (
    <article className="group bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800/90 p-3.5 flex flex-col hover:border-indigo-200 dark:hover:border-neutral-700 hover:shadow-md transition-all duration-200">
      {/* Inset rounded thumbnail */}
      <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100 dark:bg-neutral-900 mb-3">
        <Image
          src={course.thumbnailUrl}
          alt={course.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          priority={priority}
        />
        {isFree ? (
          <span className="absolute top-2.5 left-2.5 bg-black/75 backdrop-blur-xs text-white text-[11px] font-medium px-2.5 py-0.5 rounded-full">
            Free course
          </span>
        ) : course.discountPercent ? (
          <span className="absolute top-2.5 left-2.5 bg-indigo-600/90 backdrop-blur-xs text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
            {course.discountPercent}% OFF
          </span>
        ) : null}
      </div>

      {/* Category & Level */}
      <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 truncate">
          {course.category || "General"}
        </span>
        {course.level && (
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
              LEVEL_STYLES[course.level] ?? LEVEL_STYLES.BEGINNER
            }`}
          >
            {LEVEL_LABELS[course.level] ?? "Beginner"}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 gap-2 px-0.5">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white leading-snug line-clamp-2">
          {course.title}
        </h2>

        {/* Instructor & Rating */}
        <div className="flex items-center justify-between gap-2">
          {course.instructorName ? (
            <div className="flex items-center gap-1.5 min-w-0">
              <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                {course.instructorName.charAt(0).toUpperCase()}
              </div>
              <span className="text-xs text-gray-500 dark:text-neutral-400 truncate">
                {course.instructorName}
              </span>
            </div>
          ) : (
            <span />
          )}

          {course.avgRating != null && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400 shrink-0">
              ★ {course.avgRating}
              {course.reviewCount ? (
                <span className="text-gray-400 dark:text-neutral-500 font-normal">
                  ({course.reviewCount})
                </span>
              ) : null}
            </span>
          )}
        </div>

        {/* Meta: duration + lectures */}
        <div className="flex items-center gap-3 text-xs text-gray-400 dark:text-neutral-500">
          {course.duration && (
            <span className="flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
              {course.duration}
            </span>
          )}
          {course.lectureCount != null && (
            <span className="flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M9 9h6M9 12h6M9 15h4" />
              </svg>
              {course.lectureCount} classes
            </span>
          )}
        </div>

        {/* Price */}
        <div className="flex items-center gap-2 mt-auto pt-1">
          {discountedPrice != null ? (
            <>
              <span className="text-xs text-gray-400 dark:text-neutral-500 line-through">
                ${originalPrice.toFixed(0)}
              </span>
              <span className="text-sm font-bold text-gray-900 dark:text-white">
                ${discountedPrice.toFixed(0)}
              </span>
            </>
          ) : (
            <span className="text-sm font-bold text-gray-900 dark:text-white">
              {originalPrice === 0 ? "Free" : `$${originalPrice.toFixed(0)}`}
            </span>
          )}
        </div>

        {/* CTA Button */}
        <Link
          href={`/courses/${course.id}`}
          className="mt-1.5 w-full text-center text-sm font-medium py-2.5 px-4 rounded-xl bg-gray-100 dark:bg-neutral-900 text-gray-800 dark:text-gray-100 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-500 dark:hover:text-white transition-colors duration-200 min-h-11 flex items-center justify-center"
        >
          View Course
        </Link>
      </div>
    </article>
  );
}
