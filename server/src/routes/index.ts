import { Router } from "express";
import { prisma } from "../config/prisma.js";
import authRoutes from "./authRoutes.js";
import courseRoutes from "./courseRoutes.js";
import lectureRoutes from "./lectureRoutes.js";
import portalRoutes from "./portalRoutes.js";
import enrollmentRoutes from "./enrollmentRoutes.js";
import adminRoutes from "./adminRoutes.js";

const router = Router();

router.get("/health", async (_req, res) => {
  const startedAt = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      success: true,
      data: {
        status: "ok",
        database: "connected",
        latencyMs: Date.now() - startedAt,
        uptimeSeconds: Math.floor(process.uptime()),
      },
    });
  } catch {
    res.status(503).json({
      success: false,
      message: "Database connection unavailable",
    });
  }
});

router.use("/auth", authRoutes);
router.use("/courses", courseRoutes);
router.use("/admin", adminRoutes);
router.use("/", lectureRoutes);
router.use("/", enrollmentRoutes);
router.use("/", portalRoutes);

export default router;
