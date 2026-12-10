import { z } from "zod";

const httpsUrl = z
  .string()
  .trim()
  .url("Must be a valid URL")
  .refine((val) => val.startsWith("https://"), {
    message: "URL must use https://",
  });

export const courseIdParamSchema = z.object({
  id: z.coerce.number().int().positive("Invalid course ID"),
});

export const courseListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  search: z.string().trim().max(100).optional(),
  pricing: z.enum(["all", "free", "paid", "discounted"]).default("all"),
  sort: z.enum(["newest", "price_asc", "price_desc", "popular"]).default("newest"),
  category: z.string().trim().max(80).optional(),
  level: z.enum(["ALL", "BEGINNER", "INTERMEDIATE", "ADVANCED"]).default("ALL"),
  status: z.enum(["PUBLISHED", "DRAFT", "ALL"]).default("PUBLISHED"),
});

export const createCourseSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(5000),
  price: z.coerce.number().min(0, "Price cannot be negative").max(99999),
  thumbnailUrl: httpsUrl,
  instructorName: z.string().trim().max(120).nullable().optional(),
  duration: z.string().trim().max(60).nullable().optional(),
  discountPercent: z.coerce
    .number()
    .int()
    .min(0)
    .max(100)
    .nullable()
    .optional(),
  category: z.string().trim().min(2).max(60).default("Web Development"),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).default("BEGINNER"),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("PUBLISHED"),
  learningOutcomes: z.array(z.string().trim().min(2).max(240)).max(12).default([]),
});

export const updateCourseSchema = createCourseSchema.partial();

export const createReviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Rating must be 1 to 5").max(5, "Rating must be 1 to 5"),
  comment: z.string().trim().min(5, "Review comment must be at least 5 characters").max(1500),
});
