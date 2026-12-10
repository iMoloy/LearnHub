import type { Response } from "express";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import type { AuthenticatedRequest } from "../middleware/authMiddleware.js";
import {
  createQuizQuestionSchema,
  createQuizSchema,
  moderateDiscussionSchema,
  updateUserRoleSchema,
} from "../validators/portalSchema.js";
import { formatRelativeTime } from "../utils/lmsHelpers.js";

export const adminController = {
  getStats: asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
    const [
      totalCourses,
      publishedCourses,
      draftCourses,
      totalLectures,
      freeCourses,
      discountedCourses,
      totalUsers,
      totalEnrollments,
      totalCertificates,
      totalQuizzes,
      totalQuizAttempts,
      totalDiscussions,
    ] = await Promise.all([
      prisma.course.count(),
      prisma.course.count({ where: { status: "PUBLISHED" } }),
      prisma.course.count({ where: { status: "DRAFT" } }),
      prisma.lecture.count(),
      prisma.course.count({ where: { price: 0 } }),
      prisma.course.count({ where: { discountPercent: { gt: 0 } } }),
      prisma.user.count(),
      prisma.enrollment.count(),
      prisma.certificate.count(),
      prisma.quiz.count(),
      prisma.quizAttempt.count(),
      prisma.discussion.count(),
    ]);

    res.json({
      success: true,
      data: {
        totalCourses,
        publishedCourses,
        draftCourses,
        totalLectures,
        freeCourses,
        discountedCourses,
        totalUsers,
        totalEnrollments,
        totalCertificates,
        totalQuizzes,
        totalQuizAttempts,
        totalDiscussions,
      },
    });
  }),

  listUsers: asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: {
          select: {
            enrollments: true,
            certificates: true,
            quizAttempts: true,
          },
        },
      },
    });

    res.json({
      success: true,
      data: users.map(({ _count, ...rest }) => ({
        ...rest,
        enrollmentsCount: _count.enrollments,
        certificatesCount: _count.certificates,
        quizAttemptsCount: _count.quizAttempts,
      })),
    });
  }),

  updateUserRole: asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new AppError("Invalid user ID", 400);
      }

      if (req.user?.userId === id) {
        throw new AppError("You cannot change your own role", 400);
      }

      const parsed = updateUserRoleSchema.parse(req.body);
      const user = await prisma.user.update({
        where: { id },
        data: { role: parsed.role },
        select: { id: true, name: true, email: true, role: true },
      });

      res.json({ success: true, data: user });
    }
  ),

  listQuizzes: asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
    const quizzes = await prisma.quiz.findMany({
      orderBy: { id: "asc" },
      include: {
        questionItems: { orderBy: [{ position: "asc" }, { id: "asc" }] },
        _count: { select: { attempts: true } },
      },
    });

    res.json({
      success: true,
      data: quizzes.map((q) => ({
        ...q,
        attemptsCount: q._count.attempts,
      })),
    });
  }),

  createQuiz: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const parsed = createQuizSchema.parse(req.body);
    const course = await prisma.course.findUnique({
      where: { id: parsed.courseId },
      select: { id: true, title: true },
    });
    if (!course) {
      throw new AppError("Course not found", 404);
    }

    const quiz = await prisma.quiz.create({
      data: {
        title: parsed.title,
        course: course.title,
        courseId: course.id,
        questions: 0,
        duration: parsed.duration,
        difficulty: parsed.difficulty,
        passScore: parsed.passScore,
        status: "Available",
      },
    });

    res.status(201).json({ success: true, data: quiz });
  }),

  deleteQuiz: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid quiz ID", 400);
    }
    await prisma.quiz.delete({ where: { id } });
    res.json({ success: true, data: { id } });
  }),

  addQuizQuestion: asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
      const quizId = Number(req.params.id);
      if (!Number.isInteger(quizId) || quizId <= 0) {
        throw new AppError("Invalid quiz ID", 400);
      }

      const parsed = createQuizQuestionSchema.parse(req.body);
      if (parsed.correctIndex >= parsed.options.length) {
        throw new AppError("Correct answer index is out of range", 400);
      }

      const quiz = await prisma.quiz.findUnique({
        where: { id: quizId },
        select: { id: true, _count: { select: { questionItems: true } } },
      });
      if (!quiz) {
        throw new AppError("Quiz not found", 404);
      }

      const [question] = await prisma.$transaction([
        prisma.quizQuestion.create({
          data: {
            quizId,
            prompt: parsed.prompt,
            options: parsed.options,
            correctIndex: parsed.correctIndex,
            explanation: parsed.explanation,
            position: quiz._count.questionItems,
          },
        }),
        prisma.quiz.update({
          where: { id: quizId },
          data: { questions: quiz._count.questionItems + 1 },
        }),
      ]);

      res.status(201).json({ success: true, data: question });
    }
  ),

  deleteQuizQuestion: asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
      const questionId = Number(req.params.questionId);
      if (!Number.isInteger(questionId) || questionId <= 0) {
        throw new AppError("Invalid question ID", 400);
      }

      const question = await prisma.quizQuestion.findUnique({
        where: { id: questionId },
        select: { id: true, quizId: true },
      });
      if (!question) {
        throw new AppError("Question not found", 404);
      }

      await prisma.quizQuestion.delete({ where: { id: questionId } });
      const count = await prisma.quizQuestion.count({
        where: { quizId: question.quizId },
      });
      await prisma.quiz.update({
        where: { id: question.quizId },
        data: { questions: count },
      });

      res.json({ success: true, data: { id: questionId } });
    }
  ),

  moderateDiscussion: asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new AppError("Invalid discussion ID", 400);
      }

      const parsed = moderateDiscussionSchema.parse(req.body);
      const updated = await prisma.discussion.update({
        where: { id },
        data: {
          ...(parsed.isPinned !== undefined ? { isPinned: parsed.isPinned } : {}),
          ...(parsed.isSolved !== undefined ? { isSolved: parsed.isSolved } : {}),
          ...(parsed.badge !== undefined ? { badge: parsed.badge } : {}),
        },
      });

      res.json({
        success: true,
        data: {
          ...updated,
          time: formatRelativeTime(updated.createdAt),
        },
      });
    }
  ),

  deleteDiscussion: asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new AppError("Invalid discussion ID", 400);
      }

      await prisma.discussion.delete({ where: { id } });
      res.json({ success: true, data: { id } });
    }
  ),
};
