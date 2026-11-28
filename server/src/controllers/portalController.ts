import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import type { AuthenticatedRequest } from "../middleware/authMiddleware.js";
import { userModel } from "../models/userModel.js";

const createDiscussionSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(220),
  category: z.string().trim().min(2, "Category is required").max(60),
  courseId: z.coerce.number().int().positive().optional(),
});

export const getCertificates = asyncHandler(async (_req: Request, res: Response) => {
  const certificates = await prisma.certificate.findMany({
    orderBy: { id: "asc" },
  });
  res.json({ success: true, data: certificates });
});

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

export const getProgress = asyncHandler(async (_req: Request, res: Response) => {
  const progress = await prisma.learningProgress.findMany({
    orderBy: { id: "asc" },
  });
  res.json({ success: true, data: progress });
});

export const getDiscussions = asyncHandler(async (_req: Request, res: Response) => {
  const discussions = await prisma.discussion.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  res.json({ success: true, data: discussions });
});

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
    if (parsed.courseId) {
      const course = await prisma.course.findUnique({
        where: { id: parsed.courseId },
        select: { id: true, title: true },
      });
      if (course) {
        courseLink = `/courses/${course.id}`;
        courseTitle = course.title;
      }
    }

    const discussion = await prisma.discussion.create({
      data: {
        title: parsed.title,
        category: parsed.category,
        author: author.name,
        avatar: author.name.charAt(0).toUpperCase() || "S",
        replies: 0,
        upvotes: 1,
        time: "Just now",
        badge: "New",
        courseLink,
        courseTitle,
      },
    });

    res.status(201).json({ success: true, data: discussion });
  }
);

export const upvoteDiscussion = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid discussion ID", 400);
  }

  const discussion = await prisma.discussion.update({
    where: { id },
    data: { upvotes: { increment: 1 } },
  });

  res.json({ success: true, data: discussion });
});

export const getQuizzes = asyncHandler(async (_req: Request, res: Response) => {
  const quizzes = await prisma.quiz.findMany({
    orderBy: { id: "asc" },
  });
  res.json({ success: true, data: quizzes });
});
