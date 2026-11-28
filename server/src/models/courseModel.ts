import { prisma } from "../config/prisma.js";

export interface CourseCreateInput {
  title: string;
  description: string;
  price: number;
  thumbnailUrl: string;
  instructorName?: string | null;
  duration?: string | null;
  discountPercent?: number | null;
}

export type CourseUpdateInput = Partial<CourseCreateInput>;

export interface CourseFindAllParams {
  page: number;
  limit: number;
  search?: string;
  pricing?: "all" | "free" | "paid" | "discounted";
  sort?: "newest" | "price_asc" | "price_desc";
}

export const courseModel = {
  async findAll({
    page,
    limit,
    search,
    pricing = "all",
    sort = "newest",
  }: CourseFindAllParams) {
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { instructorName: { contains: search, mode: "insensitive" } },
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
          createdAt: true,
          updatedAt: true,
          _count: {
            select: { lectures: true },
          },
        },
      }),
      prisma.course.count({ where }),
    ]);

    const items = courses.map(({ _count, price, ...rest }) => ({
      ...rest,
      price: price.toString(),
      lectureCount: _count.lectures,
    }));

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

  async findById(id: number) {
    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        lectures: {
          orderBy: [{ position: "asc" }, { id: "asc" }],
        },
      },
    });

    if (!course) return null;

    return {
      ...course,
      price: course.price.toString(),
      lectureCount: course.lectures.length,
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
