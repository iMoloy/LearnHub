"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";
import type { ActionResult, Discussion } from "@/types";

export async function createDiscussionAction(
  _prevState: ActionResult<Discussion>,
  formData: FormData
): Promise<ActionResult<Discussion>> {
  const token = await getToken();
  if (!token) {
    return { success: false, error: "Please sign in to start a discussion." };
  }

  const title = formData.get("title")?.toString().trim() ?? "";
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
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}
