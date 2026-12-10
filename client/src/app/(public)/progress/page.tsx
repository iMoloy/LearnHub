import Link from "next/link";
import type { Metadata } from "next";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";
import type { ApiResponse, LearningProgress } from "@/types";

export const metadata: Metadata = {
  title: "Learning Progress — LearnHub",
  description:
    "Track your active courses, lecture completion, and study time on LearnHub.",
};

async function getProgressData(token: string): Promise<LearningProgress[]> {
  try {
    const res = await api.get<ApiResponse<LearningProgress[]>>(
      "/api/progress",
      {
        token,
        revalidate: 0,
      }
    );
    return res.data;
  } catch {
    return [];
  }
}

export default async function ProgressPage() {
  const token = await getToken();

  if (!token) {
    return (
      <section className="max-w-3xl mx-auto">
        <div className="bg-white dark:bg-neutral-950 rounded-3xl border border-gray-100 dark:border-neutral-800 p-8 text-center space-y-4">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            Personal Progress Tracker
          </span>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Sign in to track your course progress
          </h1>
          <p className="text-xs text-gray-500 dark:text-neutral-400 max-w-md mx-auto leading-relaxed">
            Enroll in courses, mark lectures complete in the classroom, and watch your study hours and completion milestones update automatically.
          </p>
          <div className="pt-2">
            <Link
              href="/auth"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors min-h-10"
            >
              Sign In / Create Account
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const progressList = await getProgressData(token);
  const completedCount = progressList.filter((c) => c.percent === 100).length;
  const inProgressCount = progressList.length - completedCount;

  return (
    <section className="max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Learning Progress
          </h1>
          <p className="text-sm text-gray-500 dark:text-neutral-400 mt-0.5">
            Monitor your enrolled courses, completed lectures, and study time.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium">
          <span className="px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            {inProgressCount} In Progress
          </span>
          <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            {completedCount} Completed
          </span>
        </div>
      </div>

      {progressList.length === 0 ? (
        <div className="bg-white dark:bg-neutral-950 rounded-3xl border border-gray-100 dark:border-neutral-800 p-10 text-center space-y-3">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            You haven&apos;t enrolled in any courses yet
          </h2>
          <p className="text-xs text-gray-500 dark:text-neutral-400">
            Browse the catalog and enroll in a free or paid course to begin tracking progress.
          </p>
          <Link
            href="/courses"
            className="inline-flex items-center justify-center mt-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
          >
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {progressList.map((item) => (
            <article
              key={item.id}
              className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-5 flex flex-col md:flex-row md:items-center justify-between gap-5 hover:border-indigo-200 dark:hover:border-neutral-700 hover:shadow-md transition-all"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                      item.status === "Completed"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                    }`}
                  >
                    {item.status}
                  </span>
                  <span className="text-xs text-gray-400 dark:text-neutral-500">
                    Last active: {item.lastWatched}
                  </span>
                </div>

                <h2 className="text-base font-semibold text-gray-900 dark:text-white truncate mb-1">
                  {item.title}
                </h2>
                <p className="text-xs text-gray-500 dark:text-neutral-400">
                  Instructor: {item.instructor} · Estimated study time:{" "}
                  {item.timeSpent}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4 md:w-80 flex-shrink-0">
                <div className="flex-1">
                  <div className="flex justify-between text-xs font-medium text-gray-600 dark:text-neutral-300 mb-1.5">
                    <span>Progress</span>
                    <span className="font-bold text-gray-900 dark:text-white">
                      {item.percent}% ({item.completedLectures}/
                      {item.totalLectures} lectures)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-neutral-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        item.percent === 100
                          ? "bg-emerald-500"
                          : "bg-indigo-600 dark:bg-indigo-400"
                      }`}
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>

                <Link
                  href={
                    item.courseId
                      ? `/courses/${item.courseId}/learn`
                      : "/courses"
                  }
                  className="text-center text-xs font-semibold py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white transition-colors whitespace-nowrap min-h-10 flex items-center justify-center"
                >
                  {item.percent === 100 ? "Review Course" : "Continue Lesson"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
