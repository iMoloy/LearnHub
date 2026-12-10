import { Router } from "express";
import {
  enrollInCourse,
  getMyEnrollments,
  toggleLectureComplete,
} from "../controllers/enrollmentController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/courses/:id/enroll", authMiddleware, enrollInCourse);
router.get("/enrollments/me", authMiddleware, getMyEnrollments);
router.post("/lectures/:id/complete", authMiddleware, toggleLectureComplete);

export default router;
