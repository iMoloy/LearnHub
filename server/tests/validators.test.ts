import test from "node:test";
import assert from "node:assert/strict";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from "../src/validators/authSchema.js";
import {
  courseListQuerySchema,
  createCourseSchema,
  createReviewSchema,
} from "../src/validators/courseSchema.js";
import {
  createLectureSchema,
  reorderLecturesSchema,
} from "../src/validators/lectureSchema.js";
import {
  createDiscussionSchema,
  createQuizQuestionSchema,
  createQuizSchema,
  createReplySchema,
  submitQuizAttemptSchema,
} from "../src/validators/portalSchema.js";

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

test("loginSchema, updateProfileSchema, and changePasswordSchema validate fields", () => {
  assert.throws(() => loginSchema.parse({ email: "bad", password: "x" }));
  const profile = updateProfileSchema.parse({ name: "  New Name  " });
  assert.equal(profile.name, "New Name");

  assert.throws(() => changePasswordSchema.parse({ newPassword: "123" }));
  const pw = changePasswordSchema.parse({
    currentPassword: "oldpassword",
    newPassword: "newpassword123",
  });
  assert.equal(pw.newPassword, "newpassword123");
});

test("courseListQuerySchema applies search, pricing, category, level, status defaults", () => {
  const parsed = courseListQuerySchema.parse({});
  assert.equal(parsed.page, 1);
  assert.equal(parsed.limit, 20);
  assert.equal(parsed.pricing, "all");
  assert.equal(parsed.sort, "newest");
  assert.equal(parsed.level, "ALL");
  assert.equal(parsed.status, "PUBLISHED");

  const filtered = courseListQuerySchema.parse({
    search: "nextjs",
    pricing: "free",
    sort: "popular",
    category: "Web Development",
    level: "ADVANCED",
  });
  assert.equal(filtered.search, "nextjs");
  assert.equal(filtered.pricing, "free");
  assert.equal(filtered.sort, "popular");
  assert.equal(filtered.category, "Web Development");
  assert.equal(filtered.level, "ADVANCED");
});

test("createCourseSchema requires https thumbnailUrl and applies LMS defaults", () => {
  assert.throws(() =>
    createCourseSchema.parse({
      title: "Test Course",
      description: "Long enough description here",
      price: 10,
      thumbnailUrl: "http://example.com/img.jpg",
    })
  );

  const valid = createCourseSchema.parse({
    title: "Test Course",
    description: "Long enough description here",
    price: 29,
    thumbnailUrl: "https://i.ytimg.com/vi/c9Wg6Cb_YlU/hqdefault.jpg",
  });
  assert.equal(valid.category, "Web Development");
  assert.equal(valid.level, "BEGINNER");
  assert.equal(valid.status, "PUBLISHED");
});

test("createReviewSchema enforces 1..5 rating and comment length", () => {
  assert.throws(() => createReviewSchema.parse({ rating: 6, comment: "Great!" }));
  assert.throws(() => createReviewSchema.parse({ rating: 5, comment: "ok" }));
  const valid = createReviewSchema.parse({
    rating: "5",
    comment: "Very helpful curriculum!",
  });
  assert.equal(valid.rating, 5);
});

test("lecture schemas validate YouTube URLs and reorder payloads", () => {
  const lec = createLectureSchema.parse({
    title: "Intro",
    videoUrl: "https://www.youtube.com/watch?v=c9Wg6Cb_YlU",
    durationMinutes: 25,
  });
  assert.equal(lec.position, 0);
  assert.equal(lec.durationMinutes, 25);

  assert.throws(() =>
    createLectureSchema.parse({
      title: "Intro",
      videoUrl: "https://vimeo.com/123456",
    })
  );

  const reorder = reorderLecturesSchema.parse({ lectureIds: ["3", "1", "2"] });
  assert.deepEqual(reorder.lectureIds, [3, 1, 2]);
});

test("portal schemas validate discussions, replies, quizzes, and questions", () => {
  const disc = createDiscussionSchema.parse({
    title: "How to tune Postgres?",
    body: "Looking for GIN index tips",
    category: "Databases",
  });
  assert.equal(disc.category, "Databases");

  const reply = createReplySchema.parse({ body: "Use EXPLAIN ANALYZE first." });
  assert.equal(reply.body, "Use EXPLAIN ANALYZE first.");

  const attempt = submitQuizAttemptSchema.parse({ answers: { "1": "0", "2": 2 } });
  assert.equal(attempt.answers["1"], 0);
  assert.equal(attempt.answers["2"], 2);

  const quiz = createQuizSchema.parse({
    title: "SQL Mastery Quiz",
    courseId: 4,
    passScore: "80%",
  });
  assert.equal(quiz.passScore, "80%");

  const q = createQuizQuestionSchema.parse({
    prompt: "What does EXPLAIN ANALYZE do?",
    options: ["Runs query and returns plan", "Deletes table"],
    correctIndex: 0,
  });
  assert.equal(q.options.length, 2);
});
