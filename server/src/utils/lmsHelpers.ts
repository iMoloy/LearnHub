import crypto from "node:crypto";
import { prisma } from "../config/prisma.js";

/** Format a Date into a human-friendly relative timestamp string. */
export function formatRelativeTime(date: Date): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

/** Issue a verified certificate for a user and course if none exists yet. */
export async function ensureCourseCertificate(params: {
  userId: number;
  courseId: number;
  grade?: string;
}) {
  const existing = await prisma.certificate.findFirst({
    where: { userId: params.userId, courseId: params.courseId },
  });
  if (existing) return existing;

  const [user, course] = await Promise.all([
    prisma.user.findUnique({ where: { id: params.userId }, select: { name: true } }),
    prisma.course.findUnique({
      where: { id: params.courseId },
      select: { title: true, instructorName: true, category: true },
    }),
  ]);

  if (!user || !course) return null;

  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  const year = new Date().getFullYear();
  const certCode = `LH-${year}-${params.courseId}-${suffix}`;

  return prisma.certificate.create({
    data: {
      certCode,
      userId: params.userId,
      courseId: params.courseId,
      recipientName: user.name,
      title: course.title,
      issuer: "LearnHub Academy",
      instructor: course.instructorName ?? "LearnHub Faculty",
      issueDate: new Date().toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      }),
      grade: params.grade ?? "100% (Completed)",
      skills: [course.category, "Course Mastery", "Practical Assessment"],
      credentialUrl: `/certificates/${certCode}`,
      verified: true,
    },
  });
}
