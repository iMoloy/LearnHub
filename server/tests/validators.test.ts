import test from "node:test";
import assert from "node:assert/strict";
import {
  googleAuthSchema,
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from "../src/validators/authSchema.js";
import {
  courseListQuerySchema,
  createCourseSchema,
} from "../src/validators/courseSchema.js";
import {
  createLectureSchema,
  reorderLecturesSchema,
} from "../src/validators/lectureSchema.js";

test("googleAuthSchema preserves optional redirectUri", () => {
  const parsed = googleAuthSchema.parse({
    code: "abc-code",
    redirectUri: "http://localhost:3000/api/auth/google/callback",
  });
  assert.equal(parsed.code, "abc-code");
  assert.equal(parsed.redirectUri, "http://localhost:3000/api/auth/google/callback");
});

test("registerSchema rejects short passwords and normalizes validation", () => {
  assert.throws(() =>
    registerSchema.parse({ name: "Ali", email: "ali@example.com", password: "123" })
  );
  const valid = registerSchema.parse({
    name: "  Ali Hasan  ",
    email: "ali@example.com",
    password: "password123",
  });
  assert.equal(valid.name, "Ali Hasan");
});

test("loginSchema and updateProfileSchema validate required fields", () => {
  assert.throws(() => loginSchema.parse({ email: "bad", password: "x" }));
  const profile = updateProfileSchema.parse({ name: "  New Name  " });
  assert.equal(profile.name, "New Name");
});

test("courseListQuerySchema applies search, pricing, sort defaults", () => {
  const parsed = courseListQuerySchema.parse({});
  assert.equal(parsed.page, 1);
  assert.equal(parsed.limit, 20);
  assert.equal(parsed.pricing, "all");
  assert.equal(parsed.sort, "newest");

  const filtered = courseListQuerySchema.parse({
    search: "nextjs",
    pricing: "free",
    sort: "price_asc",
  });
  assert.equal(filtered.search, "nextjs");
  assert.equal(filtered.pricing, "free");
  assert.equal(filtered.sort, "price_asc");
});

test("createCourseSchema requires https thumbnailUrl", () => {
  assert.throws(() =>
    createCourseSchema.parse({
      title: "Test Course",
      description: "Long enough description here",
      price: 10,
      thumbnailUrl: "http://example.com/img.jpg",
    })
  );
});

test("lecture schemas validate YouTube URLs and reorder payloads", () => {
  const lec = createLectureSchema.parse({
    title: "Intro",
    videoUrl: "https://www.youtube.com/watch?v=c9Wg6Cb_YlU",
  });
  assert.equal(lec.position, 0);

  assert.throws(() =>
    createLectureSchema.parse({
      title: "Intro",
      videoUrl: "https://vimeo.com/123456",
    })
  );

  const reorder = reorderLecturesSchema.parse({ lectureIds: ["3", "1", "2"] });
  assert.deepEqual(reorder.lectureIds, [3, 1, 2]);
});
