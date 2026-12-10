import type { Metadata } from "next";
import { CommunityBoard } from "@/components/community-board";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";
import type { ApiResponse, Course, Discussion, PaginatedResponse } from "@/types";

export const metadata: Metadata = {
  title: "Community Discussions — LearnHub",
  description:
    "Join discussions, ask technical questions, and collaborate with peers on LearnHub.",
};

async function getDiscussionsData(token?: string): Promise<Discussion[]> {
  try {
    const res = await api.get<ApiResponse<Discussion[]>>("/api/community", {
      token,
      revalidate: 0,
    });
    return res.data;
  } catch {
    return [];
  }
}

async function getCoursesList(): Promise<Course[]> {
  try {
    const res = await api.get<PaginatedResponse<Course>>("/api/courses?limit=50", {
      tags: ["courses"],
      revalidate: 60,
    });
    return res.data;
  } catch {
    return [];
  }
}

export default async function CommunityPage() {
  const token = await getToken();
  const [discussions, courses] = await Promise.all([
    getDiscussionsData(token ?? undefined),
    getCoursesList(),
  ]);

  return (
    <CommunityBoard
      initialDiscussions={discussions}
      courses={courses}
      isAuthenticated={Boolean(token)}
    />
  );
}
