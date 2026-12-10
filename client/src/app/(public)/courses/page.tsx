import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { CourseCard } from "@/components/course-card";
import { CourseFilters } from "@/components/course-filters";
import { EmptyState } from "@/components/empty-state";
import { api } from "@/lib/api";
import type { PaginatedResponse, Course } from "@/types";

export const metadata: Metadata = {
  title: "All Courses",
  description: "Browse all available online courses on LearnHub.",
};

interface CoursesPageProps {
  searchParams: Promise<{
    page?: string;
    search?: string;
    pricing?: string;
    sort?: string;
    category?: string;
    level?: string;
  }>;
}

async function getCourses(params: {
  page: number;
  search: string;
  pricing: string;
  sort: string;
  category: string;
  level: string;
}): Promise<PaginatedResponse<Course>> {
  const qs = new URLSearchParams({
    page: String(params.page),
    limit: "12",
  });
  if (params.search) qs.set("search", params.search);
  if (params.pricing && params.pricing !== "all") qs.set("pricing", params.pricing);
  if (params.sort && params.sort !== "newest") qs.set("sort", params.sort);
  if (params.category && params.category !== "All") qs.set("category", params.category);
  if (params.level && params.level !== "ALL") qs.set("level", params.level);

  try {
    return await api.get<PaginatedResponse<Course>>(`/api/courses?${qs.toString()}`, {
      tags: ["courses"],
      revalidate: 60,
    });
  } catch {
    return {
      success: true,
      data: [],
      pagination: { page: 1, limit: 12, total: 0, totalPages: 1 },
    };
  }
}

export default async function CoursesPage({ searchParams }: CoursesPageProps) {
  const raw = await searchParams;
  const page = Math.max(1, Number(raw.page ?? 1) || 1);
  const search = raw.search?.trim() ?? "";
  const pricing = raw.pricing ?? "all";
  const sort = raw.sort ?? "newest";
  const category = raw.category?.trim() ?? "All";
  const level = raw.level?.trim() ?? "ALL";

  const { data: courses, pagination } = await getCourses({
    page,
    search,
    pricing,
    sort,
    category,
    level,
  });

  function buildPageHref(targetPage: number) {
    const qs = new URLSearchParams();
    if (search) qs.set("search", search);
    if (pricing !== "all") qs.set("pricing", pricing);
    if (sort !== "newest") qs.set("sort", sort);
    if (category !== "All") qs.set("category", category);
    if (level !== "ALL") qs.set("level", level);
    if (targetPage > 1) qs.set("page", String(targetPage));
    const str = qs.toString();
    return str ? `/courses?${str}` : "/courses";
  }

  return (
    <section className="max-w-7xl mx-auto">
      <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
        All Courses
      </h1>

      <Suspense fallback={null}>
        <CourseFilters
          initialSearch={search}
          initialPricing={pricing}
          initialSort={sort}
          initialCategory={category}
          initialLevel={level}
          total={pagination.total}
        />
      </Suspense>

      {courses.length === 0 ? (
        <EmptyState
          title={
            search || pricing !== "all" || category !== "All" || level !== "ALL"
              ? "No matching courses"
              : undefined
          }
          description={
            search || pricing !== "all" || category !== "All" || level !== "ALL"
              ? "Try adjusting your search query, topic, level, or pricing filter."
              : undefined
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {courses.map((course, index) => (
              <CourseCard key={course.id} course={course} priority={index < 4} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <nav
              aria-label="Course pagination"
              className="mt-8 flex items-center justify-center gap-2"
            >
              <Link
                href={buildPageHref(Math.max(1, pagination.page - 1))}
                aria-disabled={pagination.page <= 1}
                className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors ${
                  pagination.page <= 1
                    ? "pointer-events-none opacity-40 border-gray-200 dark:border-neutral-800 text-gray-400"
                    : "border-gray-200 dark:border-neutral-700 text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-900"
                }`}
              >
                Previous
              </Link>

              <span className="px-3 text-xs text-gray-500 dark:text-neutral-400">
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <Link
                href={buildPageHref(Math.min(pagination.totalPages, pagination.page + 1))}
                aria-disabled={pagination.page >= pagination.totalPages}
                className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors ${
                  pagination.page >= pagination.totalPages
                    ? "pointer-events-none opacity-40 border-gray-200 dark:border-neutral-800 text-gray-400"
                    : "border-gray-200 dark:border-neutral-700 text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-900"
                }`}
              >
                Next
              </Link>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
