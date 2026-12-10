"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";
import type { ActionResult, AdminQuiz, Discussion } from "@/types";

async function adminToken(): Promise<string> {
  const token = await getToken();
  if (!token) redirect("/admin/login");
  return token;
}

export async function createAdminQuizAction(
  _prev: ActionResult<AdminQuiz>,
  formData: FormData
): Promise<ActionResult<AdminQuiz>> {
  const token = await adminToken();
  const title = formData.get("title")?.toString().trim() ?? "";
  const courseId = Number(formData.get("courseId"));
  const duration = formData.get("duration")?.toString().trim() || "15 mins";
  const difficulty = formData.get("difficulty")?.toString() || "Beginner";
  const passScore = formData.get("passScore")?.toString().trim() || "75%";

  if (title.length < 3 || !courseId) {
    return { success: false, error: "Title and course are required." };
  }

  try {
    const res = await api.post<{ success: true; data: AdminQuiz }>(
      "/api/admin/quizzes",
      { title, courseId, duration, difficulty, passScore },
      { token }
    );
    revalidatePath("/admin/quizzes", "page");
    revalidatePath("/quiz", "page");
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function deleteAdminQuizAction(quizId: number): Promise<ActionResult> {
  const token = await adminToken();
  try {
    await api.delete(`/api/admin/quizzes/${quizId}`, { token });
    revalidatePath("/admin/quizzes", "page");
    revalidatePath("/quiz", "page");
    return { success: true };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function addQuizQuestionAction(
  quizId: number,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const token = await adminToken();
  const prompt = formData.get("prompt")?.toString().trim() ?? "";
  const options = [
    formData.get("opt0")?.toString().trim() ?? "",
    formData.get("opt1")?.toString().trim() ?? "",
    formData.get("opt2")?.toString().trim() ?? "",
    formData.get("opt3")?.toString().trim() ?? "",
  ].filter(Boolean);
  const correctIndex = Number(formData.get("correctIndex") ?? 0);
  const explanation = formData.get("explanation")?.toString().trim() || undefined;

  if (prompt.length < 5 || options.length < 2) {
    return {
      success: false,
      error: "Question prompt and at least 2 options are required.",
    };
  }

  try {
    await api.post(
      `/api/admin/quizzes/${quizId}/questions`,
      { prompt, options, correctIndex, explanation },
      { token }
    );
    revalidatePath("/admin/quizzes", "page");
    revalidatePath("/quiz", "page");
    return { success: true };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function deleteQuizQuestionAction(
  questionId: number
): Promise<ActionResult> {
  const token = await adminToken();
  try {
    await api.delete(`/api/admin/questions/${questionId}`, { token });
    revalidatePath("/admin/quizzes", "page");
    revalidatePath("/quiz", "page");
    return { success: true };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function updateUserRoleAction(
  userId: number,
  role: "ADMIN" | "STUDENT"
): Promise<ActionResult> {
  const token = await adminToken();
  try {
    await api.patch(`/api/admin/users/${userId}/role`, { role }, { token });
    revalidatePath("/admin/users", "page");
    return { success: true };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function moderateDiscussionAction(
  id: number,
  payload: { isPinned?: boolean; isSolved?: boolean }
): Promise<ActionResult<Discussion>> {
  const token = await adminToken();
  try {
    const res = await api.patch<{ success: true; data: Discussion }>(
      `/api/admin/community/${id}`,
      payload,
      { token }
    );
    revalidatePath("/admin/community", "page");
    revalidatePath("/community", "page");
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function deleteDiscussionAction(id: number): Promise<ActionResult> {
  const token = await adminToken();
  try {
    await api.delete(`/api/admin/community/${id}`, { token });
    revalidatePath("/admin/community", "page");
    revalidatePath("/community", "page");
    return { success: true };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}
