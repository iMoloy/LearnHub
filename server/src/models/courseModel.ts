import type { CourseLevel, CourseStatus } from "@prisma/client";
import { prisma } from "../config/prisma.js";

export interface CourseCreateInput {
  title: string;
  description: string;
  price: number;
  thumbnailUrl: string;
  instructorName?: string | null;
  duration?: string | null;
  discountPercent?: number | null;
  category?: string;
  level?: CourseLevel;
  status?: CourseStatus;
  learningOutcomes?: string[];
}

export type CourseUpdateInput = Partial<CourseCreateInput>;

export interface CourseFindAllParams {
  page: number;
  limit: number;
  search?: string;
  pricing?: "all" | "free" | "paid" | "discounted";
  sort?: "newest" | "price_asc" | "price_desc" | "popular";
  category?: string;
  level?: "ALL" | CourseLevel;
  status?: "ALL" | CourseStatus;
}

export const courseModel = {
  async findAll({
    page,
    limit,
    search,
    pricing = "all",
    sort = "newest",
    category,
    level = "ALL",
    status = "PUBLISHED",
  }: CourseFindAllParams) {
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (status !== "ALL") {
      where.status = status;
    }
    if (category && category !== "All") {
      where.category = category;
    }
    if (level !== "ALL") {
      where.level = level;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { instructorName: { contains: search, mode: "insensitive" } },
        { category: { contains: search, mode: "insensitive" } },
      ];
    }

    if (pricing === "free") {
      where.price = 0;
    } else if (pricing === "paid") {
      where.price = { gt: 0 };
    } else if (pricing === "discounted") {
      where.discountPercent = { gt: 0 };
    }

    const orderBy =
      sort === "price_asc"
        ? { price: "asc" as const }
        : sort === "price_desc"
        ? { price: "desc" as const }
        : sort === "popular"
        ? { enrollments: { _count: "desc" as const } }
        : { createdAt: "desc" as const };

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        select: {
          id: true,
          title: true,
          description: true,
          price: true,
          thumbnailUrl: true,
          instructorName: true,
          duration: true,
          discountPercent: true,
          category: true,
          level: true,
          status: true,
          learningOutcomes: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: { lectures: true, enrollments: true, reviews: true },
          },
          reviews: {
            select: { rating: true },
          },
        },
      }),
      prisma.course.count({ where }),
    ]);

    const items = courses.map(({ _count, reviews, price, ...rest }) => {
      const avgRating =
        reviews.length > 0
          ? Number(
              (
                reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
              ).toFixed(1)
            )
          : null;

      return {
        ...rest,
        price: price.toString(),
        lectureCount: _count.lectures,
        enrollmentCount: _count.enrollments,
        reviewCount: _count.reviews,
        avgRating,
      };
    });

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  },

  async findById(id: number, userId?: number) {
    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        lectures: {
          orderBy: [{ position: "asc" }, { id: "asc" }],
        },
        reviews: {
          include: {
            user: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 20,
        },
        _count: {
          select: { enrollments: true, reviews: true },
        },
      },
    });

    if (!course) return null;

    let isEnrolled = false;
    let completedLectureIds: number[] = [];

    if (userId) {
      const [enrollment, progress] = await Promise.all([
        prisma.enrollment.findUnique({
          where: { userId_courseId: { userId, courseId: id } },
          select: { id: true },
        }),
        prisma.lectureProgress.findMany({
          where: {
            userId,
            completed: true,
            lecture: { courseId: id },
          },
          select: { lectureId: true },
        }),
      ]);
      isEnrolled = Boolean(enrollment);
      completedLectureIds = progress.map((p) => p.lectureId);
    }

    const avgRating =
      course.reviews.length > 0
        ? Number(
            (
              course.reviews.reduce((sum, r) => sum + r.rating, 0) /
              course.reviews.length
            ).toFixed(1)
          )
        : null;

    return {
      ...course,
      price: course.price.toString(),
      lectureCount: course.lectures.length,
      enrollmentCount: course._count.enrollments,
      reviewCount: course._count.reviews,
      avgRating,
      isEnrolled,
      completedLectureIds,
      reviews: course.reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
        userName: r.user.name,
      })),
    };
  },

  async create(data: CourseCreateInput) {
    const course = await prisma.course.create({
      data,
    });
    return {
      ...course,
      price: course.price.toString(),
    };
  },

  async update(id: number, data: CourseUpdateInput) {
    const course = await prisma.course.update({
      where: { id },
      data,
    });
    return {
      ...course,
      price: course.price.toString(),
    };
  },

  delete(id: number) {
    return prisma.course.delete({
      where: { id },
    });
  },
};
