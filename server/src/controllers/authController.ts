import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import { env } from "../config/env.js";
import { userModel } from "../models/userModel.js";
import { signToken } from "../utils/jwt.js";
import { AppError } from "../utils/AppError.js";
import type { AuthenticatedRequest } from "../middleware/authMiddleware.js";

export const authController = {
  async register(req: Request, res: Response): Promise<void> {
    const { name, email, password } = req.body as {
      name: string;
      email: string;
      password: string;
    };

    const existing = await userModel.findByEmail(email);
    if (existing) {
      throw new AppError("An account with this email already exists", 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userModel.create({
      name,
      email,
      passwordHash,
    });

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  },

  async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body as { email: string; password: string };

    const user = await userModel.findByEmail(email);
    if (!user || !user.passwordHash) {
      throw new AppError("Invalid email or password", 401);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new AppError("Invalid email or password", 401);
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  },

  async googleLogin(req: Request, res: Response): Promise<void> {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
      throw new AppError("Google OAuth is not configured on the server", 500);
    }

    const { code, redirectUri } = req.body as { code: string; redirectUri?: string };

    let effectiveRedirectUri = env.GOOGLE_REDIRECT_URI;
    if (redirectUri) {
      const allowedOrigins = env.FRONTEND_URL.split(",")
        .map((url) => {
          try {
            return new URL(url.trim()).origin;
          } catch {
            return "";
          }
        })
        .filter(Boolean);

      if (env.NODE_ENV !== "production") {
        allowedOrigins.push("http://localhost:3000", "http://127.0.0.1:3000");
      }

      try {
        const parsed = new URL(redirectUri);
        if (
          allowedOrigins.includes(parsed.origin) &&
          parsed.pathname === "/api/auth/google/callback"
        ) {
          effectiveRedirectUri = redirectUri;
        }
      } catch {
        // Ignore malformed redirectUri and fall back to env.GOOGLE_REDIRECT_URI
      }
    }

    const client = new OAuth2Client(
      env.GOOGLE_CLIENT_ID,
      env.GOOGLE_CLIENT_SECRET,
      effectiveRedirectUri
    );

    let tokens;
    try {
      const response = await client.getToken({
        code,
        redirect_uri: effectiveRedirectUri,
      });
      tokens = response.tokens;
    } catch (err: unknown) {
      const errorObj = err as {
        response?: { data?: { error_description?: string; error?: string } };
        message?: string;
      };
      const details =
        errorObj?.response?.data?.error_description ||
        errorObj?.response?.data?.error ||
        errorObj?.message ||
        "Invalid Google authorization code";
      console.error("Google token exchange error:", details);
      const clientMessage =
        env.NODE_ENV === "production"
          ? "Google authentication failed. Please try again."
          : `Google login error: ${details}`;
      throw new AppError(clientMessage, 401);
    }

    if (!tokens.id_token) {
      throw new AppError("Google ID token missing", 401);
    }

    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email || !payload.email_verified) {
      throw new AppError("Verified Google email is required", 401);
    }

    const email = payload.email.toLowerCase();
    const existing = await userModel.findByEmail(email);

    // If existing user is ADMIN or email is in admin list, assign ADMIN role; otherwise STUDENT
    const role: "ADMIN" | "STUDENT" =
      existing?.role === "ADMIN" || env.adminEmailList.includes(email)
        ? "ADMIN"
        : "STUDENT";

    const user = await userModel.upsertGoogleUser({
      name: payload.name ?? email.split("@")[0],
      email,
      googleId: payload.sub,
      role,
    });

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  },

  async me(req: AuthenticatedRequest, res: Response): Promise<void> {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const user = await userModel.findById(req.user.userId);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    res.json({
      success: true,
      data: user,
    });
  },

  async updateMe(req: AuthenticatedRequest, res: Response): Promise<void> {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const { name } = req.body as { name: string };
    const updated = await userModel.updateName(req.user.userId, name);

    res.json({
      success: true,
      data: updated,
    });
  },
};
