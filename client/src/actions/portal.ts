"use server";

import { revalidatePath, updateTag } from "next/cache";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";
import type {
  ActionResult,
  CourseReview,
  Discussion,
  DiscussionReplyItem,
  QuizAttemptResult,
  QuizDetail,
} from "@/types";

export async function enrollCourseAction(
  courseId: number
): Promise<ActionResult> {
  const token = await getToken();
  if (!token) {
    return { success: false, error: "Please sign in to enroll in this course." };
  }

  try {
    await api.post(`/api/courses/${courseId}/enroll`, {}, { token });
    updateTag(`course-${courseId}`);
    revalidatePath(`/courses/${courseId}`, "page");
    revalidatePath(`/courses/${courseId}/learn`, "page");
    revalidatePath("/progress", "page");
    revalidatePath("/", "page");
    return { success: true };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function toggleLectureCompleteAction(
  lectureId: number,
  courseId: number,
  completed?: boolean
): Promise<
  ActionResult<{
    lectureId: number;
    completed: boolean;
    completedLectureIds: number[];
    percent: number;
    certificateIssued: { certCode: string } | null;
  }>
> {
  const token = await getToken();
  if (!token) {
    return { success: false, error: "Please sign in to save progress." };
  }

  try {
    const res = await api.post<{
      success: true;
      data: {
        lectureId: number;
        completed: boolean;
        completedLectureIds: number[];
        percent: number;
        certificateIssued: { certCode: string } | null;
      };
    }>(
      `/api/lectures/${lectureId}/complete`,
      completed !== undefined ? { completed } : {},
      { token }
    );
    updateTag(`course-${courseId}`);
    revalidatePath(`/courses/${courseId}/learn`, "page");
    revalidatePath("/progress", "page");
    revalidatePath("/certificates", "page");
    revalidatePath("/", "page");
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function createCourseReviewAction(
  courseId: number,
  _prevState: ActionResult<CourseReview>,
  formData: FormData
): Promise<ActionResult<CourseReview>> {
  const token = await getToken();
  if (!token) {
    return { success: false, error: "Please sign in to leave a review." };
  }

  const rating = Number(formData.get("rating") ?? 5);
  const comment = formData.get("comment")?.toString().trim() ?? "";

  if (comment.length < 5) {
    return { success: false, error: "Review must be at least 5 characters." };
  }

  try {
    const res = await api.post<{ success: true; data: CourseReview }>(
      `/api/courses/${courseId}/reviews`,
      { rating, comment },
      { token }
    );
    updateTag("courses");
    updateTag(`course-${courseId}`);
    revalidatePath(`/courses/${courseId}`, "page");
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function createDiscussionAction(
  _prevState: ActionResult<Discussion>,
  formData: FormData
): Promise<ActionResult<Discussion>> {
  const token = await getToken();
  if (!token) {
    return { success: false, error: "Please sign in to start a discussion." };
  }

  const title = formData.get("title")?.toString().trim() ?? "";
  const body = formData.get("body")?.toString().trim() ?? "";
  const category = formData.get("category")?.toString().trim() ?? "";
  const courseIdRaw = formData.get("courseId")?.toString().trim();

  if (title.length < 5) {
    return { success: false, error: "Question/topic must be at least 5 characters." };
  }
  if (!category) {
    return { success: false, error: "Please select a category." };
  }

  try {
    const res = await api.post<{ success: true; data: Discussion }>(
      "/api/community",
      {
        title,
        body,
        category,
        ...(courseIdRaw ? { courseId: Number(courseIdRaw) } : {}),
      },
      { token }
    );
    revalidatePath("/community", "page");
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function createReplyAction(
  discussionId: number,
  _prevState: ActionResult<DiscussionReplyItem>,
  formData: FormData
): Promise<ActionResult<DiscussionReplyItem>> {
  const token = await getToken();
  if (!token) {
    return { success: false, error: "Please sign in to post a reply." };
  }

  const body = formData.get("body")?.toString().trim() ?? "";
  if (body.length < 2) {
    return { success: false, error: "Reply must be at least 2 characters." };
  }

  try {
    const res = await api.post<{ success: true; data: DiscussionReplyItem }>(
      `/api/community/${discussionId}/replies`,
      { body },
      { token }
    );
    revalidatePath(`/community/${discussionId}`, "page");
    revalidatePath("/community", "page");
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function upvoteDiscussionAction(
  discussionId: number
): Promise<ActionResult<Discussion>> {
  const token = await getToken();
  if (!token) {
    return { success: false, error: "Please sign in to upvote discussions." };
  }

  try {
    const res = await api.post<{ success: true; data: Discussion }>(
      `/api/community/${discussionId}/upvote`,
      {},
      { token }
    );
    revalidatePath("/community", "page");
    revalidatePath(`/community/${discussionId}`, "page");
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function getQuizDetailAction(
  quizId: number
): Promise<ActionResult<QuizDetail>> {
  const token = await getToken();
  try {
    const res = await api.get<{ success: true; data: QuizDetail }>(
      `/api/quizzes/${quizId}`,
      { token: token ?? undefined, revalidate: 0 }
    );
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function submitQuizAttemptAction(
  quizId: number,
  answers: Record<string, number>
): Promise<ActionResult<QuizAttemptResult>> {
  const token = await getToken();
  if (!token) {
    return { success: false, error: "Please sign in to submit assessments." };
  }

  try {
    const res = await api.post<{ success: true; data: QuizAttemptResult }>(
      `/api/quizzes/${quizId}/attempt`,
      { answers },
      { token }
    );
    revalidatePath("/quiz", "page");
    revalidatePath("/certificates", "page");
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}
