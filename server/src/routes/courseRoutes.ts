import { Router } from "express";
import { courseController } from "../controllers/courseController.js";
import {
  authMiddleware,
  optionalAuthMiddleware,
  requireAdmin,
} from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import {
  courseIdParamSchema,
  courseListQuerySchema,
  createCourseSchema,
  createReviewSchema,
  updateCourseSchema,
} from "../validators/courseSchema.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get(
  "/",
  optionalAuthMiddleware,
  validate({ query: courseListQuerySchema }),
  asyncHandler(courseController.list)
);

router.get(
  "/:id",
  optionalAuthMiddleware,
  validate({ params: courseIdParamSchema }),
  asyncHandler(courseController.getById)
);

router.post(
  "/:id/reviews",
  authMiddleware,
  validate({ params: courseIdParamSchema, body: createReviewSchema }),
  asyncHandler(courseController.createReview)
);

router.post(
  "/",
  authMiddleware,
  requireAdmin,
  validate({ body: createCourseSchema }),
  asyncHandler(courseController.create)
);

router.put(
  "/:id",
  authMiddleware,
  requireAdmin,
  validate({ params: courseIdParamSchema, body: updateCourseSchema }),
  asyncHandler(courseController.update)
);

router.delete(
  "/:id",
  authMiddleware,
  requireAdmin,
  validate({ params: courseIdParamSchema }),
  asyncHandler(courseController.remove)
);

export default router;
