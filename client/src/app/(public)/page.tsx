import Link from "next/link";
import Image from "next/image";
import { CourseCard } from "@/components/course-card";
import { EmptyState } from "@/components/empty-state";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";
import type {
  ApiResponse,
  Course,
  EnrollmentSummary,
  PaginatedResponse,
} from "@/types";

export const metadata = {
  title: "LearnHub — Master Modern Tech & Design",
  description:
    "Explore curated courses, track real progress, pass assessments, and earn verified credentials.",
};

const TOPIC_PILLS = [
  "Web Development",
  "UI/UX Design",
  "Databases",
  "DevOps",
  "Backend & APIs",
  "Data & Python",
  "Security",
];

async function getCourses(): Promise<{ courses: Course[]; total: number }> {
  try {
    const res = await api.get<PaginatedResponse<Course>>(
      "/api/courses?limit=8",
      {
        tags: ["courses"],
        revalidate: 60,
      }
    );
    return { courses: res.data, total: res.pagination.total };
  } catch {
    return { courses: [], total: 0 };
  }
}

async function getMyEnrollments(): Promise<EnrollmentSummary[]> {
  const token = await getToken();
  if (!token) return [];
  try {
    const res = await api.get<ApiResponse<EnrollmentSummary[]>>(
      "/api/enrollments/me",
      { token, revalidate: 0 }
    );
    return res.data;
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [{ courses, total }, enrollments] = await Promise.all([
    getCourses(),
    getMyEnrollments(),
  ]);

  const activeEnrollments = enrollments.filter((e) => e.percent < 100);
  const resumeList =
    activeEnrollments.length > 0 ? activeEnrollments : enrollments.slice(0, 3);
  const freeCount = courses.filter((c) => parseFloat(c.price) === 0).length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Compact Bento Hero with Platform-Matched Background */}
      <section className="relative overflow-hidden rounded-3xl border border-gray-200/80 dark:border-neutral-800 bg-slate-900 p-6 sm:p-8 shadow-sm">
        <Image
          src="/images/hero-bg.svg"
          alt=""
          fill
          priority
          unoptimized
          aria-hidden="true"
          className="object-cover object-center opacity-90 dark:opacity-100 pointer-events-none select-none"
        />
        {/* Contrast scrim for crisp legibility */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-indigo-950/45 dark:from-black/90 dark:via-black/75 dark:to-indigo-950/45"
          aria-hidden="true"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 backdrop-blur-xs">
              Interactive Learning Platform
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              Build production-ready skills with structured courses &amp; verified certificates
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Watch distraction-free video lectures, mark your progress lesson by lesson, challenge yourself with graded quizzes, and earn shareable credentials.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/courses"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold transition-colors min-h-11 shadow-sm"
              >
                Explore Catalog
              </Link>
              <Link
                href="/quiz"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-white/20 bg-white/10 backdrop-blur-xs text-white hover:bg-white/20 text-sm font-medium transition-colors min-h-11"
              >
                Take a Skill Quiz
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 lg:w-80 shrink-0">
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-3.5 text-center">
              <p className="text-xl font-bold text-white">
                {total}
              </p>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Courses
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-3.5 text-center">
              <p className="text-xl font-bold text-indigo-300">
                {freeCount}+
              </p>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Free Tracks
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-3.5 text-center">
              <p className="text-xl font-bold text-emerald-300">
                100%
              </p>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Verified Certs
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Continue Learning Rail (signed-in learners with enrollments) */}
      {resumeList.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Continue Learning
              </h2>
              <p className="text-xs text-gray-500 dark:text-neutral-400">
                Pick up right where you left off
              </p>
            </div>
            <Link
              href="/progress"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View full progress →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {resumeList.slice(0, 3).map((item) => (
              <Link
                key={item.courseId}
                href={`/courses/${item.courseId}/learn${
                  item.nextLectureId ? `?lecture=${item.nextLectureId}` : ""
                }`}
                className="group bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-4 flex gap-3.5 hover:border-indigo-300 dark:hover:border-neutral-700 hover:shadow-md transition-all"
              >
                <div className="relative w-24 h-16 rounded-xl overflow-hidden bg-gray-100 dark:bg-neutral-900 shrink-0">
                  <Image
                    src={item.thumbnailUrl}
                    alt={item.title}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold text-gray-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {item.title}
                    </p>
                    {item.nextLectureTitle && (
                      <p className="text-[11px] text-gray-500 dark:text-neutral-400 truncate mt-0.5">
                        Next: {item.nextLectureTitle}
                      </p>
                    )}
                  </div>
                  <div className="mt-2">
                    <div className="flex justify-between text-[10px] font-medium text-gray-500 dark:text-neutral-400 mb-1">
                      <span>
                        {item.completedLectures}/{item.totalLectures} lectures
                      </span>
                      <span className="font-bold text-gray-900 dark:text-white">
                        {item.percent}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-gray-100 dark:bg-neutral-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          item.percent === 100
                            ? "bg-emerald-500"
                            : "bg-indigo-600 dark:bg-indigo-400"
                        }`}
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Browse by Topic */}
      <section>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-gray-500 dark:text-neutral-400 mr-1">
            Browse by topic:
          </span>
          {TOPIC_PILLS.map((cat) => (
            <Link
              key={cat}
              href={`/courses?category=${encodeURIComponent(cat)}`}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-neutral-950 border border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-neutral-300 hover:border-indigo-300 hover:text-indigo-600 dark:hover:border-indigo-700 dark:hover:text-indigo-400 transition-colors"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Courses */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Featured Courses
            </h2>
            <p className="text-xs text-gray-500 dark:text-neutral-400 mt-0.5">
              Curated video curriculums ready for self-paced mastery
            </p>
          </div>
          <Link
            href="/courses"
            className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 rounded-full px-4 py-2 hover:border-indigo-300 dark:hover:border-neutral-700 transition-colors"
          >
            See all ({total})
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        {courses.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {courses.map((course, index) => (
              <CourseCard
                key={course.id}
                course={course}
                priority={index < 4}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
