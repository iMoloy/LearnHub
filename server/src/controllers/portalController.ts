import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { ensureCourseCertificate, formatRelativeTime } from "../utils/lmsHelpers.js";
import {
  createDiscussionSchema,
  createReplySchema,
  submitQuizAttemptSchema,
} from "../validators/portalSchema.js";
import type { AuthenticatedRequest } from "../middleware/authMiddleware.js";
import { userModel } from "../models/userModel.js";

export const getCertificates = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError("Please sign in to view your certificates", 401);
    }

    const certificates = await prisma.certificate.findMany({
      where: { userId: req.user.userId },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: certificates });
  }
);

export const getCertificateByCode = asyncHandler(async (req: Request, res: Response) => {
  const certCode = String(req.params.certCode ?? "").trim();
  const certificate = await prisma.certificate.findUnique({
    where: { certCode },
  });
  if (!certificate) {
    throw new AppError("Certificate not found", 404);
  }
  res.json({ success: true, data: certificate });
});

export const getProgress = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError("Please sign in to view your learning progress", 401);
    }

    const enrollments = await prisma.enrollment.findMany({
      where: { userId: req.user.userId },
      include: {
        course: {
          include: {
            lectures: {
              orderBy: [{ position: "asc" }, { id: "asc" }],
              select: { id: true, durationMinutes: true },
            },
          },
        },
      },
      orderBy: { enrolledAt: "desc" },
    });

    const completedRows = await prisma.lectureProgress.findMany({
      where: { userId: req.user.userId, completed: true },
      select: { lectureId: true, completedAt: true },
      orderBy: { completedAt: "desc" },
    });

    const completedMap = new Map(
      completedRows.map((row) => [row.lectureId, row.completedAt])
    );

    const progress = enrollments.map((enr) => {
      const totalLectures = enr.course.lectures.length;
      const completedLecturesList = enr.course.lectures.filter((l) =>
        completedMap.has(l.id)
      );
      const completedLectures = completedLecturesList.length;
      const percent =
        totalLectures > 0
          ? Math.round((completedLectures / totalLectures) * 100)
          : 0;

      const latestCompletion = completedLecturesList
        .map((l) => completedMap.get(l.id)!)
        .sort((a, b) => b.getTime() - a.getTime())[0];

      const totalMinutes = completedLecturesList.reduce(
        (sum, l) => sum + (l.durationMinutes ?? 25),
        0
      );
      const hrs = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;
      const timeSpent = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;

      return {
        id: enr.id,
        courseId: enr.courseId,
        title: enr.course.title,
        instructor: enr.course.instructorName ?? "LearnHub Instructor",
        completedLectures,
        totalLectures,
        percent,
        status: percent === 100 ? "Completed" : "In Progress",
        lastWatched: latestCompletion
          ? formatRelativeTime(latestCompletion)
          : formatRelativeTime(enr.enrolledAt),
        timeSpent,
        createdAt: enr.enrolledAt.toISOString(),
      };
    });

    res.json({ success: true, data: progress });
  }
);

export const getDiscussions = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const discussions = await prisma.discussion.findMany({
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }, { id: "desc" }],
      include: {
        _count: { select: { discussionReplies: true, discussionUpvotes: true } },
        ...(req.user
          ? {
              discussionUpvotes: {
                where: { userId: req.user.userId },
                select: { id: true },
              },
            }
          : {}),
      },
    });

    const data = discussions.map((d) => {
      const userHasUpvoted =
        "discussionUpvotes" in d && Array.isArray(d.discussionUpvotes)
          ? d.discussionUpvotes.length > 0
          : false;

      return {
        id: d.id,
        title: d.title,
        body: d.body,
        category: d.category,
        author: d.author,
        avatar: d.avatar,
        replies: Math.max(d.replies, d._count.discussionReplies),
        upvotes: d.upvotes,
        time: formatRelativeTime(d.createdAt),
        badge: d.badge,
        isPinned: d.isPinned,
        isSolved: d.isSolved,
        courseId: d.courseId,
        courseLink: d.courseLink,
        courseTitle: d.courseTitle,
        userHasUpvoted,
        createdAt: d.createdAt.toISOString(),
      };
    });

    res.json({ success: true, data });
  }
);

export const getDiscussionById = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid discussion ID", 400);
    }

    const discussion = await prisma.discussion.findUnique({
      where: { id },
      include: {
        discussionReplies: {
          orderBy: { createdAt: "asc" },
        },
        ...(req.user
          ? {
              discussionUpvotes: {
                where: { userId: req.user.userId },
                select: { id: true },
              },
            }
          : {}),
      },
    });

    if (!discussion) {
      throw new AppError("Discussion not found", 404);
    }

    const userHasUpvoted =
      "discussionUpvotes" in discussion &&
      Array.isArray(discussion.discussionUpvotes)
        ? discussion.discussionUpvotes.length > 0
        : false;

    res.json({
      success: true,
      data: {
        id: discussion.id,
        title: discussion.title,
        body: discussion.body,
        category: discussion.category,
        author: discussion.author,
        avatar: discussion.avatar,
        replies: Math.max(discussion.replies, discussion.discussionReplies.length),
        upvotes: discussion.upvotes,
        time: formatRelativeTime(discussion.createdAt),
        badge: discussion.badge,
        isPinned: discussion.isPinned,
        isSolved: discussion.isSolved,
        courseId: discussion.courseId,
        courseLink: discussion.courseLink,
        courseTitle: discussion.courseTitle,
        userHasUpvoted,
        createdAt: discussion.createdAt.toISOString(),
        threadReplies: discussion.discussionReplies.map((r) => ({
          id: r.id,
          authorName: r.authorName,
          authorAvatar: r.authorAvatar,
          body: r.body,
          time: formatRelativeTime(r.createdAt),
          createdAt: r.createdAt.toISOString(),
        })),
      },
    });
  }
);

export const createDiscussion = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError("Please sign in to post a discussion", 401);
    }

    const parsed = createDiscussionSchema.parse(req.body);
    const author = await userModel.findById(req.user.userId);
    if (!author) {
      throw new AppError("User not found", 404);
    }

    let courseLink: string | null = null;
    let courseTitle: string | null = null;
    let resolvedCourseId: number | null = null;
    if (parsed.courseId) {
      const course = await prisma.course.findUnique({
        where: { id: parsed.courseId },
        select: { id: true, title: true },
      });
      if (course) {
        resolvedCourseId = course.id;
        courseLink = `/courses/${course.id}`;
        courseTitle = course.title;
      }
    }

    const discussion = await prisma.discussion.create({
      data: {
        title: parsed.title,
        body: parsed.body,
        category: parsed.category,
        author: author.name,
        avatar: author.name.charAt(0).toUpperCase() || "S",
        authorId: author.id,
        replies: 0,
        upvotes: 1,
        time: "Just now",
        badge: "New",
        courseId: resolvedCourseId,
        courseLink,
        courseTitle,
        discussionUpvotes: {
          create: { userId: author.id },
        },
      },
    });

    res.status(201).json({
      success: true,
      data: {
        ...discussion,
        userHasUpvoted: true,
        time: "Just now",
        createdAt: discussion.createdAt.toISOString(),
      },
    });
  }
);

export const createDiscussionReply = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError("Please sign in to reply", 401);
    }

    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid discussion ID", 400);
    }

    const parsed = createReplySchema.parse(req.body);
    const [author, discussion] = await Promise.all([
      userModel.findById(req.user.userId),
      prisma.discussion.findUnique({ where: { id }, select: { id: true } }),
    ]);

    if (!author) throw new AppError("User not found", 404);
    if (!discussion) throw new AppError("Discussion not found", 404);

    const [reply] = await prisma.$transaction([
      prisma.discussionReply.create({
        data: {
          discussionId: id,
          authorId: author.id,
          authorName: author.name,
          authorAvatar: author.name.charAt(0).toUpperCase() || "S",
          body: parsed.body,
        },
      }),
      prisma.discussion.update({
        where: { id },
        data: { replies: { increment: 1 } },
      }),
    ]);

    res.status(201).json({
      success: true,
      data: {
        id: reply.id,
        authorName: reply.authorName,
        authorAvatar: reply.authorAvatar,
        body: reply.body,
        time: "Just now",
        createdAt: reply.createdAt.toISOString(),
      },
    });
  }
);

export const upvoteDiscussion = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError("Please sign in to upvote discussions", 401);
    }

    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid discussion ID", 400);
    }

    const discussionExists = await prisma.discussion.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!discussionExists) {
      throw new AppError("Discussion not found", 404);
    }

    const existingUpvote = await prisma.discussionUpvote.findUnique({
      where: { discussionId_userId: { discussionId: id, userId: req.user.userId } },
    });

    let updated;
    let userHasUpvoted: boolean;

    if (existingUpvote) {
      [, updated] = await prisma.$transaction([
        prisma.discussionUpvote.delete({ where: { id: existingUpvote.id } }),
        prisma.discussion.update({
          where: { id },
          data: { upvotes: { decrement: 1 } },
        }),
      ]);
      userHasUpvoted = false;
    } else {
      [, updated] = await prisma.$transaction([
        prisma.discussionUpvote.create({
          data: { discussionId: id, userId: req.user.userId },
        }),
        prisma.discussion.update({
          where: { id },
          data: { upvotes: { increment: 1 } },
        }),
      ]);
      userHasUpvoted = true;
    }

    res.json({
      success: true,
      data: {
        ...updated,
        time: formatRelativeTime(updated.createdAt),
        userHasUpvoted,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  }
);

export const getQuizzes = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const quizzes = await prisma.quiz.findMany({
      orderBy: { id: "asc" },
      include: {
        _count: { select: { questionItems: true } },
        ...(req.user
          ? {
              attempts: {
                where: { userId: req.user.userId },
                orderBy: { scorePercent: "desc" },
                take: 1,
              },
            }
          : {}),
      },
    });

    const data = quizzes.map((q) => {
      const topAttempt =
        "attempts" in q && Array.isArray(q.attempts) && q.attempts.length > 0
          ? q.attempts[0]
          : null;

      return {
        id: q.id,
        title: q.title,
        course: q.course,
        courseId: q.courseId,
        questions: q._count.questionItems || q.questions,
        duration: q.duration,
        difficulty: q.difficulty,
        passScore: q.passScore,
        status: topAttempt?.passed ? "Completed" : "Available",
        bestScore: topAttempt ? `${topAttempt.scorePercent}%` : null,
        createdAt: q.createdAt.toISOString(),
      };
    });

    res.json({ success: true, data });
  }
);

export const getQuizById = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid quiz ID", 400);
    }

    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: {
        questionItems: {
          orderBy: [{ position: "asc" }, { id: "asc" }],
          select: {
            id: true,
            prompt: true,
            options: true,
            position: true,
          },
        },
        ...(req.user
          ? {
              attempts: {
                where: { userId: req.user.userId },
                orderBy: { createdAt: "desc" },
                take: 5,
                select: {
                  id: true,
                  scorePercent: true,
                  correctCount: true,
                  totalCount: true,
                  passed: true,
                  createdAt: true,
                },
              },
            }
          : {}),
      },
    });

    if (!quiz) {
      throw new AppError("Quiz not found", 404);
    }

    res.json({
      success: true,
      data: {
        id: quiz.id,
        title: quiz.title,
        course: quiz.course,
        courseId: quiz.courseId,
        duration: quiz.duration,
        difficulty: quiz.difficulty,
        passScore: quiz.passScore,
        questions: quiz.questionItems.length,
        questionItems: quiz.questionItems,
        recentAttempts:
          "attempts" in quiz && Array.isArray(quiz.attempts) ? quiz.attempts : [],
      },
    });
  }
);

export const submitQuizAttempt = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError("Please sign in to submit an assessment", 401);
    }

    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid quiz ID", 400);
    }

    const parsed = submitQuizAttemptSchema.parse(req.body);

    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: {
        questionItems: {
          orderBy: [{ position: "asc" }, { id: "asc" }],
        },
      },
    });

    if (!quiz || quiz.questionItems.length === 0) {
      throw new AppError("Quiz or questions not found", 404);
    }

    let correctCount = 0;
    const results = quiz.questionItems.map((q) => {
      const selectedIndex = parsed.answers[String(q.id)] ?? -1;
      const isCorrect = selectedIndex === q.correctIndex;
      if (isCorrect) correctCount += 1;

      return {
        questionId: q.id,
        selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const totalCount = quiz.questionItems.length;
    const scorePercent = Math.round((correctCount / totalCount) * 100);
    const passThreshold = parseInt(quiz.passScore.replace("%", ""), 10) || 70;
    const passed = scorePercent >= passThreshold;

    const attempt = await prisma.quizAttempt.create({
      data: {
        quizId: quiz.id,
        userId: req.user.userId,
        scorePercent,
        correctCount,
        totalCount,
        passed,
        answers: parsed.answers,
      },
    });

    let certificateIssued: { certCode: string } | null = null;
    if (passed && quiz.courseId) {
      const cert = await ensureCourseCertificate({
        userId: req.user.userId,
        courseId: quiz.courseId,
        grade: `${scorePercent}% (${scorePercent >= 95 ? "High Distinction" : "Distinction"})`,
      });
      if (cert) {
        certificateIssued = { certCode: cert.certCode };
      }
    }

    res.status(201).json({
      success: true,
      data: {
        attemptId: attempt.id,
        scorePercent,
        correctCount,
        totalCount,
        passed,
        passScore: quiz.passScore,
        results,
        certificateIssued,
      },
    });
  }
);
