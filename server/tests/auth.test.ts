import test from "node:test";
import assert from "node:assert/strict";

process.env.DATABASE_URL ??= "postgresql://user:pass@localhost:5432/learnhub";
process.env.JWT_SECRET ??= "super-secret-test-key-at-least-16-chars";

test("signToken and verifyToken round-trip user payload", async () => {
  const { signToken, verifyToken } = await import("../src/utils/jwt.js");
  const token = signToken({ userId: 42, email: "admin@learnhub.com", role: "ADMIN" });
  const decoded = verifyToken(token);
  assert.equal(decoded.userId, 42);
  assert.equal(decoded.email, "admin@learnhub.com");
  assert.equal(decoded.role, "ADMIN");
});

test("authMiddleware rejects missing Bearer header", async () => {
  const { authMiddleware } = await import("../src/middleware/authMiddleware.js");
  let capturedError: unknown = null;
  authMiddleware(
    { headers: {} } as never,
    {} as never,
    (err?: unknown) => {
      capturedError = err;
    }
  );
  assert.ok(capturedError instanceof Error);
  assert.equal((capturedError as { statusCode?: number }).statusCode, 401);
});

test("requireAdmin blocks STUDENT role with 403", async () => {
  const { requireAdmin } = await import("../src/middleware/authMiddleware.js");
  let capturedError: unknown = null;
  requireAdmin(
    { user: { userId: 1, email: "student@example.com", role: "STUDENT" } } as never,
    {} as never,
    (err?: unknown) => {
      capturedError = err;
    }
  );
  assert.ok(capturedError instanceof Error);
  assert.equal((capturedError as { statusCode?: number }).statusCode, 403);
});
