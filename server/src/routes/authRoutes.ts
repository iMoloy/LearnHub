import { Router } from "express";
import { authController } from "../controllers/authController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { loginRateLimiter } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from "../validators/authSchema.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.post(
  "/register",
  loginRateLimiter,
  validate({ body: registerSchema }),
  asyncHandler(authController.register)
);

router.post(
  "/login",
  loginRateLimiter,
  validate({ body: loginSchema }),
  asyncHandler(authController.login)
);

router.get("/me", authMiddleware, asyncHandler(authController.me));
router.patch(
  "/me",
  authMiddleware,
  validate({ body: updateProfileSchema }),
  asyncHandler(authController.updateMe)
);

router.post(
  "/change-password",
  authMiddleware,
  validate({ body: changePasswordSchema }),
  asyncHandler(authController.changePassword)
);

export default router;
