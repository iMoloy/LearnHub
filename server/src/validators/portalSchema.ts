import { z } from "zod";

export const createDiscussionSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(220),
  body: z.string().trim().max(4000).default(""),
  category: z.string().trim().min(2, "Category is required").max(60),
  courseId: z.coerce.number().int().positive().optional(),
});

export const createReplySchema = z.object({
  body: z.string().trim().min(2, "Reply must be at least 2 characters").max(2500),
});

export const submitQuizAttemptSchema = z.object({
  answers: z.record(z.string(), z.coerce.number().int().min(0).max(10)),
});

export const createQuizSchema = z.object({
  title: z.string().trim().min(3, "Quiz title is required").max(200),
  courseId: z.coerce.number().int().positive("Course is required"),
  duration: z.string().trim().min(2).max(40).default("15 mins"),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]).default("Beginner"),
  passScore: z.string().trim().regex(/^\d{1,3}%$/, "Pass score must look like 80%").default("75%"),
});

export const createQuizQuestionSchema = z.object({
  prompt: z.string().trim().min(5, "Question prompt is required").max(500),
  options: z.array(z.string().trim().min(1)).min(2, "At least 2 options required").max(6),
  correctIndex: z.coerce.number().int().min(0).max(5),
  explanation: z.string().trim().max(600).optional(),
});

export const moderateDiscussionSchema = z.object({
  isPinned: z.boolean().optional(),
  isSolved: z.boolean().optional(),
  badge: z.string().trim().max(40).nullable().optional(),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(["ADMIN", "STUDENT"]),
});
