import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CourseClassroom } from "@/components/course-classroom";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";
import type { CourseWithLectures } from "@/types";

interface LearnPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lecture?: string }>;
}

async function getCourse(
  id: string,
  token?: string
): Promise<CourseWithLectures | null> {
  try {
    const res = await api.get<{ success: true; data: CourseWithLectures }>(
      `/api/courses/${id}`,
      { token, revalidate: 0 }
    );
    return res.data;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: LearnPageProps): Promise<Metadata> {
  const { id } = await params;
  const course = await getCourse(id);
  if (!course) return { title: "Classroom" };
  return {
    title: `Learn: ${course.title}`,
  };
}

export default async function CourseLearnPage({
  params,
  searchParams,
}: LearnPageProps) {
  const [{ id }, query, token] = await Promise.all([
    params,
    searchParams,
    getToken(),
  ]);

  const course = await getCourse(id, token ?? undefined);
  if (!course) notFound();

  const price = parseFloat(course.price);
  const discounted =
    course.discountPercent != null
      ? price * (1 - course.discountPercent / 100)
      : null;
  const isPaid = (discounted ?? price) > 0;
  const initialLectureId = query.lecture ? Number(query.lecture) : undefined;

  if (isPaid && !course.isEnrolled) {
    return (
      <div className="max-w-xl mx-auto bg-white dark:bg-neutral-950 rounded-3xl border border-gray-100 dark:border-neutral-800 p-8 text-center space-y-4">
        <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
          Enrollment Required
        </span>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          Enroll to unlock the full classroom
        </h1>
        <p className="text-xs text-gray-500 dark:text-neutral-400 leading-relaxed">
          &ldquo;{course.title}&rdquo; is a premium course. Complete enrollment from the course overview page to watch all lectures, track progress, and earn your certificate.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            href={`/courses/${course.id}`}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
          >
            Go to Course Overview
          </Link>
        </div>
      </div>
    );
  }

  return (
    <CourseClassroom
      course={course}
      initialLectureId={initialLectureId}
      isAuthenticated={Boolean(token)}
    />
  );
}
