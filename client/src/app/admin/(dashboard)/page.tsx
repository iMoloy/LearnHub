import Link from "next/link";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";
import { redirect } from "next/navigation";
import type { AdminStats, Course, PaginatedResponse } from "@/types";
import { ConfirmDeleteCourse } from "@/components/confirm-delete-course";
import Image from "next/image";

async function getAdminData(token: string): Promise<{
  courses: Course[];
  stats: AdminStats | null;
}> {
  const [coursesRes, statsRes] = await Promise.allSettled([
    api.get<PaginatedResponse<Course>>("/api/courses?limit=50&status=ALL", {
      token,
      tags: ["courses"],
      revalidate: 0,
    }),
    api.get<{ success: true; data: AdminStats }>("/api/admin/stats", {
      token,
      revalidate: 0,
    }),
  ]);

  return {
    courses: coursesRes.status === "fulfilled" ? coursesRes.value.data : [],
    stats: statsRes.status === "fulfilled" ? statsRes.value.data : null,
  };
}

export default async function AdminCoursesPage() {
  const token = await getToken();
  if (!token) redirect("/admin/login");

  const { courses, stats } = await getAdminData(token);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Admin Studio — Courses
          </h1>
          <p className="text-xs text-gray-500 dark:text-neutral-400 mt-0.5">
            Manage published &amp; draft courses, curriculum lectures, and platform metrics.
          </p>
        </div>
        <Link
          href="/admin/courses/new"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-sm font-semibold rounded-xl transition-colors min-h-10 flex items-center gap-1.5"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add course
        </Link>
      </div>

      {/* Overview Stats (live SQL aggregation) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <div className="bg-white dark:bg-neutral-950 rounded-xl border border-gray-100 dark:border-neutral-800 p-4">
          <p className="text-[11px] text-gray-500 dark:text-neutral-400">Courses</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {stats?.totalCourses ?? courses.length}
          </p>
        </div>
        <div className="bg-white dark:bg-neutral-950 rounded-xl border border-gray-100 dark:border-neutral-800 p-4">
          <p className="text-[11px] text-gray-500 dark:text-neutral-400">Lectures</p>
          <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
            {stats?.totalLectures ?? 0}
          </p>
        </div>
        <div className="bg-white dark:bg-neutral-950 rounded-xl border border-gray-100 dark:border-neutral-800 p-4">
          <p className="text-[11px] text-gray-500 dark:text-neutral-400">Users</p>
          <p className="text-2xl font-bold text-sky-600 dark:text-sky-400 mt-1">
            {stats?.totalUsers ?? 0}
          </p>
        </div>
        <div className="bg-white dark:bg-neutral-950 rounded-xl border border-gray-100 dark:border-neutral-800 p-4">
          <p className="text-[11px] text-gray-500 dark:text-neutral-400">Enrollments</p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {stats?.totalEnrollments ?? 0}
          </p>
        </div>
        <div className="bg-white dark:bg-neutral-950 rounded-xl border border-gray-100 dark:border-neutral-800 p-4">
          <p className="text-[11px] text-gray-500 dark:text-neutral-400">Certificates</p>
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
            {stats?.totalCertificates ?? 0}
          </p>
        </div>
        <div className="bg-white dark:bg-neutral-950 rounded-xl border border-gray-100 dark:border-neutral-800 p-4">
          <p className="text-[11px] text-gray-500 dark:text-neutral-400">Quiz Attempts</p>
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">
            {stats?.totalQuizAttempts ?? 0}
          </p>
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-16 text-gray-400 dark:text-neutral-500 text-sm">
          No courses yet.{" "}
          <Link href="/admin/courses/new" className="text-indigo-600 underline">
            Add the first one
          </Link>
          .
        </div>
      ) : (
        <>
          <div className="hidden md:block bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-neutral-800 text-left text-xs">
                  <th className="px-5 py-3.5 font-medium text-gray-500 dark:text-neutral-400 w-16">
                    Thumb
                  </th>
                  <th className="px-5 py-3.5 font-medium text-gray-500 dark:text-neutral-400">
                    Title
                  </th>
                  <th className="px-5 py-3.5 font-medium text-gray-500 dark:text-neutral-400">
                    Status
                  </th>
                  <th className="px-5 py-3.5 font-medium text-gray-500 dark:text-neutral-400">
                    Lectures
                  </th>
                  <th className="px-5 py-3.5 font-medium text-gray-500 dark:text-neutral-400">
                    Enrolled
                  </th>
                  <th className="px-5 py-3.5 font-medium text-gray-500 dark:text-neutral-400">
                    Price
                  </th>
                  <th className="px-5 py-3.5 font-medium text-gray-500 dark:text-neutral-400 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-neutral-900">
                {courses.map((course) => (
                  <tr
                    key={course.id}
                    className="hover:bg-gray-50 dark:hover:bg-neutral-900/60 transition-colors"
                  >
                    <td className="px-5 py-3">
                      <div className="relative w-12 h-8 rounded overflow-hidden bg-gray-100 dark:bg-neutral-900">
                        <Image
                          src={course.thumbnailUrl}
                          alt={course.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                    </td>
                    <td className="px-5 py-3 max-w-xs">
                      <p className="font-medium text-gray-900 dark:text-white truncate">
                        {course.title}
                      </p>
                      <p className="text-[11px] text-gray-400 dark:text-neutral-500">
                        {course.category} · {course.level}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          course.status === "DRAFT"
                            ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                            : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        }`}
                      >
                        {course.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-500 dark:text-neutral-400">
                      {course.lectureCount ?? 0}
                    </td>
                    <td className="px-5 py-3 text-gray-500 dark:text-neutral-400">
                      {course.enrollmentCount ?? 0}
                    </td>
                    <td className="px-5 py-3 text-gray-600 dark:text-neutral-300">
                      ${parseFloat(course.price).toFixed(2)}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/courses/${course.id}/lectures`}
                          className="text-xs font-medium text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors"
                        >
                          Lectures
                        </Link>
                        <Link
                          href={`/admin/courses/${course.id}/edit`}
                          className="text-xs font-medium text-gray-600 dark:text-neutral-300 px-2.5 py-1 rounded hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
                        >
                          Edit
                        </Link>
                        <ConfirmDeleteCourse
                          courseId={course.id}
                          courseTitle={course.title}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-3">
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-white dark:bg-neutral-950 rounded-xl border border-gray-100 dark:border-neutral-800 p-4"
              >
                <div className="flex gap-3 mb-3">
                  <div className="relative w-16 h-12 rounded-lg overflow-hidden bg-gray-100 dark:bg-neutral-900 flex-shrink-0">
                    <Image
                      src={course.thumbnailUrl}
                      alt={course.title}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {course.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-neutral-400 mt-0.5">
                      ${parseFloat(course.price).toFixed(2)} ·{" "}
                      {course.lectureCount ?? 0} lectures · {course.status}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 border-t border-gray-50 dark:border-neutral-900 pt-3">
                  <Link
                    href={`/admin/courses/${course.id}/lectures`}
                    className="flex-1 text-center text-xs text-indigo-600 dark:text-indigo-400 font-medium py-1.5 rounded-lg border border-indigo-100 dark:border-indigo-900/50"
                  >
                    Lectures
                  </Link>
                  <Link
                    href={`/admin/courses/${course.id}/edit`}
                    className="flex-1 text-center text-xs text-gray-600 dark:text-neutral-300 font-medium py-1.5 rounded-lg border border-gray-200 dark:border-neutral-700"
                  >
                    Edit
                  </Link>
                  <ConfirmDeleteCourse
                    courseId={course.id}
                    courseTitle={course.title}
                  />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
