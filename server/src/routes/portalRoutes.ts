import { Router } from "express";
import {
  createDiscussion,
  getCertificateByCode,
  getCertificates,
  getDiscussions,
  getProgress,
  getQuizzes,
  upvoteDiscussion,
} from "../controllers/portalController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/certificates", getCertificates);
router.get("/certificates/:certCode", getCertificateByCode);
router.get("/progress", getProgress);
router.get("/community", getDiscussions);
router.post("/community", authMiddleware, createDiscussion);
router.post("/community/:id/upvote", authMiddleware, upvoteDiscussion);
router.get("/quizzes", getQuizzes);

export default router;
