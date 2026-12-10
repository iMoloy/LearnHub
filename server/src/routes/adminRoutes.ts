import { Router } from "express";
import { adminController } from "../controllers/adminController.js";
import { authMiddleware, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authMiddleware, requireAdmin);

router.get("/stats", adminController.getStats);
router.get("/users", adminController.listUsers);
router.patch("/users/:id/role", adminController.updateUserRole);

router.get("/quizzes", adminController.listQuizzes);
router.post("/quizzes", adminController.createQuiz);
router.delete("/quizzes/:id", adminController.deleteQuiz);
router.post("/quizzes/:id/questions", adminController.addQuizQuestion);
router.delete("/questions/:questionId", adminController.deleteQuizQuestion);

router.patch("/community/:id", adminController.moderateDiscussion);
router.delete("/community/:id", adminController.deleteDiscussion);

export default router;
