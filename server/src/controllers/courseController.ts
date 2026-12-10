import type { Request, Response } from "express";
import type { CourseLevel, CourseStatus } from "@prisma/client";
import { courseModel } from "../models/courseModel.js";
import { AppError } from "../utils/AppError.js";
import { prisma } from "../config/prisma.js";
import type { AuthenticatedRequest } from "../middleware/authMiddleware.js";

export const courseController = {
  async list(req: AuthenticatedRequest, res: Response): Promise<void> {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 20);
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const pricing = (req.query.pricing as "all" | "free" | "paid" | "discounted") ?? "all";
    const sort =
      (req.query.sort as "newest" | "price_asc" | "price_desc" | "popular") ?? "newest";
    const category =
      typeof req.query.category === "string" ? req.query.category : undefined;
    const level = (req.query.level as "ALL" | CourseLevel) ?? "ALL";

    // Only admins can list drafts or all statuses
    const requestedStatus = (req.query.status as "PUBLISHED" | "DRAFT" | "ALL") ?? "PUBLISHED";
    const effectiveStatus: "ALL" | CourseStatus =
      req.user?.role === "ADMIN" ? requestedStatus : "PUBLISHED";

    const { items, pagination } = await courseModel.findAll({
      page,
      limit,
      search,
      pricing,
      sort,
      category,
      level,
      status: effectiveStatus,
    });

    res.json({
      success: true,
      data: items,
      pagination,
    });
  },

  async getById(req: AuthenticatedRequest, res: Response): Promise<void> {
    const id = Number(req.params.id);
    const course = await courseModel.findById(id, req.user?.userId);

    if (!course) {
      throw new AppError("Course not found", 404);
    }

    if (course.status === "DRAFT" && req.user?.role !== "ADMIN") {
      throw new AppError("Course not found", 404);
    }

    res.json({
      success: true,
      data: course,
    });
  },

  async create(req: Request, res: Response): Promise<void> {
    const course = await courseModel.create(req.body);
    res.status(201).json({
      success: true,
      data: course,
    });
  },

  async update(req: Request, res: Response): Promise<void> {
    const id = Number(req.params.id);
    const course = await courseModel.update(id, req.body);
    res.json({
      success: true,
      data: course,
    });
  },

  async remove(req: Request, res: Response): Promise<void> {
    const id = Number(req.params.id);
    await courseModel.delete(id);
    res.json({
      success: true,
      data: { id },
    });
  },

  async createReview(req: AuthenticatedRequest, res: Response): Promise<void> {
    if (!req.user) {
      throw new AppError("Please sign in to submit a review", 401);
    }
    const courseId = Number(req.params.id);
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true, price: true },
    });
    if (!course) {
      throw new AppError("Course not found", 404);
    }

    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: req.user.userId, courseId } },
    });
    if (!enrollment) {
      throw new AppError("Enroll in this course before leaving a review", 403);
    }

    const { rating, comment } = req.body as { rating: number; comment: string };
    const review = await prisma.courseReview.upsert({
      where: { userId_courseId: { userId: req.user.userId, courseId } },
      update: { rating, comment },
      create: {
        userId: req.user.userId,
        courseId,
        rating,
        comment,
      },
      include: { user: { select: { name: true } } },
    });

    res.status(201).json({
      success: true,
      data: {
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
        userName: review.user.name,
      },
    });
  },
};
