import test from "node:test";
import assert from "node:assert/strict";
import { formatRelativeTime } from "../src/utils/lmsHelpers.js";

process.env.DATABASE_URL ??= "postgresql://user:pass@localhost:5432/learnhub";
process.env.JWT_SECRET ??= "super-secret-test-key-at-least-16-chars";

test("optionalAuthMiddleware passes through without header and attaches valid user", async () => {
  const { optionalAuthMiddleware } = await import("../src/middleware/authMiddleware.js");
  const { signToken } = await import("../src/utils/jwt.js");

  const reqNoAuth = { headers: {} } as { headers: Record<string, string>; user?: unknown };
  let called = false;
  optionalAuthMiddleware(reqNoAuth as never, {} as never, () => {
    called = true;
  });
  assert.equal(called, true);
  assert.equal(reqNoAuth.user, undefined);

  const token = signToken({ userId: 7, email: "s@learnhub.com", role: "STUDENT" });
  const reqWithAuth = {
    headers: { authorization: `Bearer ${token}` },
  } as { headers: Record<string, string>; user?: { userId: number; role: string } };
  optionalAuthMiddleware(reqWithAuth as never, {} as never, () => {});
  assert.equal(reqWithAuth.user?.userId, 7);
  assert.equal(reqWithAuth.user?.role, "STUDENT");
});

test("formatRelativeTime formats recent and older dates", () => {
  assert.equal(formatRelativeTime(new Date()), "Just now");
  const tenMinsAgo = new Date(Date.now() - 10 * 60 * 1000);
  assert.equal(formatRelativeTime(tenMinsAgo), "10m ago");
  const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000);
  assert.equal(formatRelativeTime(threeHoursAgo), "3h ago");
  const fiveDaysAgo = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000);
  assert.equal(formatRelativeTime(fiveDaysAgo), "5d ago");
});
