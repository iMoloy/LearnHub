import { Router } from "express";
import {
  createDiscussion,
  createDiscussionReply,
  getCertificateByCode,
  getCertificates,
  getDiscussionById,
  getDiscussions,
  getProgress,
  getQuizById,
  getQuizzes,
  submitQuizAttempt,
  upvoteDiscussion,
} from "../controllers/portalController.js";
import {
  authMiddleware,
  optionalAuthMiddleware,
} from "../middleware/authMiddleware.js";

const router = Router();

router.get("/certificates", authMiddleware, getCertificates);
router.get("/certificates/:certCode", getCertificateByCode);
router.get("/progress", authMiddleware, getProgress);

router.get("/community", optionalAuthMiddleware, getDiscussions);
router.get("/community/:id", optionalAuthMiddleware, getDiscussionById);
router.post("/community", authMiddleware, createDiscussion);
router.post("/community/:id/replies", authMiddleware, createDiscussionReply);
router.post("/community/:id/upvote", authMiddleware, upvoteDiscussion);

router.get("/quizzes", optionalAuthMiddleware, getQuizzes);
router.get("/quizzes/:id", optionalAuthMiddleware, getQuizById);
router.post("/quizzes/:id/attempt", authMiddleware, submitQuizAttempt);

export default router;
