"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { LoadingSpinner } from "@/components/loading-spinner";

interface CourseFiltersProps {
  initialSearch: string;
  initialPricing: string;
  initialSort: string;
  initialCategory: string;
  initialLevel: string;
  total: number;
}

const PRICING_OPTIONS = [
  { value: "all", label: "All" },
  { value: "free", label: "Free" },
  { value: "paid", label: "Paid" },
  { value: "discounted", label: "On Sale" },
];

const CATEGORY_OPTIONS = [
  "All",
  "Web Development",
  "UI/UX Design",
  "Databases",
  "DevOps",
  "Backend & APIs",
  "Data & Python",
  "Security",
];

const LEVEL_OPTIONS = [
  { value: "ALL", label: "All Levels" },
  { value: "BEGINNER", label: "Beginner" },
  { value: "INTERMEDIATE", label: "Intermediate" },
  { value: "ADVANCED", label: "Advanced" },
];

export function CourseFilters({
  initialSearch,
  initialPricing,
  initialSort,
  initialCategory,
  initialLevel,
  total,
}: CourseFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(initialSearch);
  const [isPending, startTransition] = useTransition();

  function updateQuery(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      const isDefault =
        !value ||
        (key === "pricing" && value === "all") ||
        (key === "sort" && value === "newest") ||
        (key === "category" && value === "All") ||
        (key === "level" && value === "ALL");

      if (isDefault) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }
    params.delete("page");
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/courses?${qs}` : "/courses");
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateQuery({ search: search.trim() });
  }

  return (
    <div className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-4 mb-6 space-y-3">
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
          <label htmlFor="course-search" className="sr-only">
            Search courses
          </label>
          <input
            id="course-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses by title, topic, or instructor…"
            className="flex-1 px-4 py-2 text-sm border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-400 dark:placeholder-neutral-500 min-h-10"
          />
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 dark:bg-indigo-500 text-white text-xs font-semibold rounded-xl hover:bg-indigo-700 dark:hover:bg-indigo-400 disabled:opacity-60 transition-colors min-h-10"
          >
            {isPending ? (
              <>
                <LoadingSpinner size="xs" variant="inverted" decorative />
                <span>Searching…</span>
              </>
            ) : (
              "Search"
            )}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by category"
            value={initialCategory}
            onChange={(e) => updateQuery({ category: e.target.value })}
            className="px-3 py-2 text-xs font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-700 dark:text-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-10"
          >
            {CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "All" ? "All Topics" : cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by level"
            value={initialLevel}
            onChange={(e) => updateQuery({ level: e.target.value })}
            className="px-3 py-2 text-xs font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-700 dark:text-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-10"
          >
            {LEVEL_OPTIONS.map((lvl) => (
              <option key={lvl.value} value={lvl.value}>
                {lvl.label}
              </option>
            ))}
          </select>

          <select
            id="course-sort"
            aria-label="Sort courses"
            value={initialSort}
            onChange={(e) => updateQuery({ sort: e.target.value })}
            className="px-3 py-2 text-xs font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-700 dark:text-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-10"
          >
            <option value="newest">Newest</option>
            <option value="popular">Most Enrolled</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter by pricing"
        >
          {PRICING_OPTIONS.map((opt) => {
            const active = initialPricing === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateQuery({ pricing: opt.value })}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  active
                    ? "bg-indigo-600 text-white dark:bg-indigo-500"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-2 text-xs text-gray-400 dark:text-neutral-500">
          {isPending && (
            <span className="inline-flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 font-medium">
              <LoadingSpinner size="xs" variant="surface" decorative />
              <span>Updating…</span>
            </span>
          )}
          <span>
            {total} {total === 1 ? "course" : "courses"} found
          </span>
        </span>
      </div>
    </div>
  );
}
