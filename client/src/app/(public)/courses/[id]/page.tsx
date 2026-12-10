import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { VideoPlayer } from "@/components/video-player";
import { CourseEnrollActions } from "@/components/course-enroll-actions";
import { CourseReviewSection } from "@/components/course-review-section";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";
import type { CourseWithLectures } from "@/types";

interface Props {
  params: Promise<{ id: string }>;
}

async function getCourse(
  id: string,
  token?: string
): Promise<CourseWithLectures | null> {
  try {
    const res = await api.get<{ success: true; data: CourseWithLectures }>(
      `/api/courses/${id}`,
      {
        token,
        tags: ["courses", `course-${id}`],
        revalidate: token ? 0 : 60,
      }
    );
    return res.data;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const course = await getCourse(id);
  if (!course) return { title: "Course not found" };
  return {
    title: course.title,
    description: course.description,
    openGraph: {
      title: course.title,
      description: course.description,
      images: [{ url: course.thumbnailUrl }],
    },
  };
}

export default async function CourseDetailPage({ params }: Props) {
  const { id } = await params;
  const token = await getToken();
  const course = await getCourse(id, token ?? undefined);

  if (!course) notFound();

  const price = parseFloat(course.price);
  const discounted =
    course.discountPercent != null
      ? price * (1 - course.discountPercent / 100)
      : null;

  const isEnrolled = Boolean(course.isEnrolled);
  const completedSet = new Set(course.completedLectureIds ?? []);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-sm text-gray-400 dark:text-neutral-500">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link
              href="/courses"
              className="hover:text-gray-600 dark:hover:text-neutral-300 transition-colors"
            >
              Courses
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <span className="inline-block bg-gray-100 dark:bg-neutral-900 text-gray-700 dark:text-neutral-200 text-xs font-medium px-3 py-1 rounded-full truncate max-w-[260px]">
              {course.title}
            </span>
          </li>
        </ol>
      </nav>

      {/* Hero section */}
      <div className="bg-white dark:bg-neutral-950 rounded-3xl border border-gray-100 dark:border-neutral-800 p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                {course.category}
              </span>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-neutral-900 text-gray-600 dark:text-neutral-300">
                {course.level}
              </span>
              {course.avgRating != null && (
                <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  ★ {course.avgRating} ({course.reviewCount ?? 0} reviews)
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white leading-tight mb-3">
              {course.title}
            </h1>
            <p className="text-sm text-gray-500 dark:text-neutral-400 leading-relaxed mb-4">
              {course.description}
            </p>

            {/* Meta row */}
            <div className="flex flex-wrap gap-4 text-xs text-gray-400 dark:text-neutral-500 mb-5">
              {course.instructorName && (
                <span className="text-gray-700 dark:text-neutral-200 font-medium">
                  Instructor: {course.instructorName}
                </span>
              )}
              {course.duration && <span>Duration: {course.duration}</span>}
              <span>{course.lectures.length} lectures</span>
              {course.enrollmentCount != null && (
                <span>{course.enrollmentCount} enrolled</span>
              )}
            </div>

            {/* Price */}
            <div className="flex items-center gap-2.5 mb-5">
              {discounted != null ? (
                <>
                  <span className="text-sm text-gray-400 dark:text-neutral-500 line-through">
                    ${price.toFixed(2)}
                  </span>
                  <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                    ${discounted.toFixed(2)}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-orange-50 text-orange-600 dark:bg-orange-950/50 dark:text-orange-300">
                    {course.discountPercent}% OFF
                  </span>
                </>
              ) : (
                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                  {price === 0 ? "Free" : `$${price.toFixed(2)}`}
                </span>
              )}
            </div>

            <CourseEnrollActions
              courseId={course.id}
              courseTitle={course.title}
              price={price}
              discountedPrice={discounted}
              isAuthenticated={Boolean(token)}
              isEnrolled={isEnrolled}
              completedCount={completedSet.size}
              totalLectures={course.lectures.length}
            />
          </div>

          {/* Right: preview video or thumbnail */}
          <div className="w-full lg:w-96 flex-shrink-0">
            {course.lectures.length > 0 ? (
              <div className="space-y-2">
                <VideoPlayer
                  videoUrl={course.lectures[0].videoUrl}
                  title={`Preview: ${course.lectures[0].title}`}
                />
                <p className="text-[11px] text-center text-gray-400 dark:text-neutral-500">
                  Free preview: {course.lectures[0].title}
                </p>
              </div>
            ) : (
              <div className="relative aspect-video rounded-2xl overflow-hidden">
                <Image
                  src={course.thumbnailUrl}
                  alt={course.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 384px"
                  className="object-cover"
                  priority
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Learning Outcomes */}
      {course.learningOutcomes && course.learningOutcomes.length > 0 && (
        <section className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-6">
          <h2 className="text-base font-bold text-gray-900 dark:text-white mb-4">
            What you&apos;ll learn
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {course.learningOutcomes.map((outcome, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs text-gray-600 dark:text-neutral-300"
              >
                <span className="w-5 h-5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 font-bold">
                  ✓
                </span>
                <span className="leading-relaxed">{outcome}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Course Syllabus (no duplicate player!) */}
      <section className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Course Curriculum
            </h2>
            <p className="text-xs text-gray-500 dark:text-neutral-400">
              {course.lectures.length} structured lessons
            </p>
          </div>
          {isEnrolled && (
            <Link
              href={`/courses/${course.id}/learn`}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Open Classroom →
            </Link>
          )}
        </div>

        {course.lectures.length === 0 ? (
          <p className="text-sm text-gray-400 py-4">
            No lectures available yet.
          </p>
        ) : (
          <ol className="divide-y divide-gray-100 dark:divide-neutral-800/80">
            {course.lectures.map((lecture, idx) => {
              const isCompleted = completedSet.has(lecture.id);
              const canOpen = isEnrolled || idx === 0;

              return (
                <li
                  key={lecture.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold shrink-0 ${
                        isCompleted
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "bg-gray-100 text-gray-600 dark:bg-neutral-900 dark:text-neutral-300"
                      }`}
                    >
                      {isCompleted ? "✓" : idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {lecture.title}
                      </p>
                      {lecture.description && (
                        <p className="text-xs text-gray-500 dark:text-neutral-400 line-clamp-1 mt-0.5">
                          {lecture.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {lecture.durationMinutes && (
                      <span className="text-xs font-mono text-gray-400 dark:text-neutral-500">
                        {lecture.durationMinutes}m
                      </span>
                    )}
                    {canOpen ? (
                      <Link
                        href={`/courses/${course.id}/learn?lecture=${lecture.id}`}
                        className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-neutral-900 text-gray-700 dark:text-neutral-200 hover:bg-indigo-600 hover:text-white transition-colors"
                      >
                        {isEnrolled ? "Watch" : "Preview"}
                      </Link>
                    ) : (
                      <span className="text-[11px] text-gray-400 dark:text-neutral-500">
                        Locked
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Reviews */}
      <CourseReviewSection
        courseId={course.id}
        initialReviews={course.reviews ?? []}
        avgRating={course.avgRating ?? null}
        canReview={isEnrolled}
      />
    </div>
  );
}
