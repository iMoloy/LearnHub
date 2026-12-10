import type { Response } from "express";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { ensureCourseCertificate } from "../utils/lmsHelpers.js";
import type { AuthenticatedRequest } from "../middleware/authMiddleware.js";

export const enrollInCourse = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError("Please sign in to enroll in this course", 401);
    }

    const courseId = Number(req.params.id);
    if (!Number.isInteger(courseId) || courseId <= 0) {
      throw new AppError("Invalid course ID", 400);
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true, price: true, discountPercent: true, status: true },
    });
    if (!course || course.status === "DRAFT") {
      throw new AppError("Course not found", 404);
    }

    const basePrice = Number(course.price);
    const paidAmount =
      course.discountPercent != null
        ? Number((basePrice * (1 - course.discountPercent / 100)).toFixed(2))
        : basePrice;

    const enrollment = await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: req.user.userId, courseId } },
      update: {},
      create: {
        userId: req.user.userId,
        courseId,
        paidAmount,
      },
    });

    res.status(201).json({
      success: true,
      data: {
        ...enrollment,
        paidAmount: enrollment.paidAmount.toString(),
      },
    });
  }
);

export const getMyEnrollments = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const enrollments = await prisma.enrollment.findMany({
      where: { userId: req.user.userId },
      include: {
        course: {
          include: {
            lectures: {
              orderBy: [{ position: "asc" }, { id: "asc" }],
              select: { id: true, title: true, durationMinutes: true },
            },
          },
        },
      },
      orderBy: { enrolledAt: "desc" },
    });

    const completedRows = await prisma.lectureProgress.findMany({
      where: { userId: req.user.userId, completed: true },
      select: { lectureId: true, completedAt: true },
    });
    const completedSet = new Set(completedRows.map((r) => r.lectureId));

    const data = enrollments.map((enr) => {
      const totalLectures = enr.course.lectures.length;
      const completedLectures = enr.course.lectures.filter((l) =>
        completedSet.has(l.id)
      ).length;
      const percent =
        totalLectures > 0
          ? Math.round((completedLectures / totalLectures) * 100)
          : 0;
      const nextLecture =
        enr.course.lectures.find((l) => !completedSet.has(l.id)) ??
        enr.course.lectures[0] ??
        null;

      return {
        courseId: enr.courseId,
        title: enr.course.title,
        thumbnailUrl: enr.course.thumbnailUrl,
        instructorName: enr.course.instructorName,
        category: enr.course.category,
        duration: enr.course.duration,
        totalLectures,
        completedLectures,
        percent,
        completedAt: enr.completedAt,
        enrolledAt: enr.enrolledAt,
        nextLectureId: nextLecture?.id ?? null,
        nextLectureTitle: nextLecture?.title ?? null,
      };
    });

    res.json({ success: true, data });
  }
);

export const toggleLectureComplete = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const lectureId = Number(req.params.id);
    if (!Number.isInteger(lectureId) || lectureId <= 0) {
      throw new AppError("Invalid lecture ID", 400);
    }

    const lecture = await prisma.lecture.findUnique({
      where: { id: lectureId },
      include: {
        course: {
          select: {
            id: true,
            price: true,
            discountPercent: true,
            lectures: { select: { id: true } },
          },
        },
      },
    });
    if (!lecture) {
      throw new AppError("Lecture not found", 404);
    }

    // Ensure user is enrolled (auto-enroll if free, require enrollment if paid)
    let enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: req.user.userId,
          courseId: lecture.courseId,
        },
      },
    });

    const effectivePrice =
      lecture.course.discountPercent != null
        ? Number(lecture.course.price) * (1 - lecture.course.discountPercent / 100)
        : Number(lecture.course.price);

    if (!enrollment) {
      if (effectivePrice === 0) {
        enrollment = await prisma.enrollment.create({
          data: {
            userId: req.user.userId,
            courseId: lecture.courseId,
            paidAmount: 0,
          },
        });
      } else {
        throw new AppError("Please enroll in this course to track progress", 403);
      }
    }

    const existing = await prisma.lectureProgress.findUnique({
      where: {
        userId_lectureId: { userId: req.user.userId, lectureId },
      },
    });

    const nextCompleted =
      typeof req.body?.completed === "boolean"
        ? req.body.completed
        : !(existing?.completed ?? false);

    if (existing) {
      await prisma.lectureProgress.update({
        where: { id: existing.id },
        data: {
          completed: nextCompleted,
          completedAt: new Date(),
        },
      });
    } else if (nextCompleted) {
      await prisma.lectureProgress.create({
        data: {
          userId: req.user.userId,
          lectureId,
          completed: true,
        },
      });
    }

    const courseLectureIds = lecture.course.lectures.map((l) => l.id);
    const completedRows = await prisma.lectureProgress.findMany({
      where: {
        userId: req.user.userId,
        completed: true,
        lectureId: { in: courseLectureIds },
      },
      select: { lectureId: true },
    });

    const completedLectureIds = completedRows.map((r) => r.lectureId);
    const percent =
      courseLectureIds.length > 0
        ? Math.round((completedLectureIds.length / courseLectureIds.length) * 100)
        : 0;

    let certificateIssued: { certCode: string } | null = null;
    if (percent === 100) {
      if (!enrollment.completedAt) {
        await prisma.enrollment.update({
          where: { id: enrollment.id },
          data: { completedAt: new Date() },
        });
      }
      const cert = await ensureCourseCertificate({
        userId: req.user.userId,
        courseId: lecture.courseId,
      });
      if (cert) {
        certificateIssued = { certCode: cert.certCode };
      }
    } else if (enrollment.completedAt) {
      await prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { completedAt: null },
      });
    }

    res.json({
      success: true,
      data: {
        lectureId,
        completed: nextCompleted,
        completedLectureIds,
        percent,
        certificateIssued,
      },
    });
  }
);
