import type { Metadata } from "next";
import { CommunityBoard } from "@/components/community-board";
import { api } from "@/lib/api";
import { isAuthenticated } from "@/lib/session";
import type { ApiResponse, Course, Discussion, PaginatedResponse } from "@/types";

export const metadata: Metadata = {
  title: "Community Discussions — LearnHub",
  description: "Join discussions, ask questions, and collaborate with student peers on LearnHub.",
};

const FALLBACK_DISCUSSIONS: Discussion[] = [
  {
    id: 1,
    title: "How to avoid layout shifts (CLS) when loading responsive images in Next.js 16?",
    category: "Next.js & React",
    author: "Tanvir Hasan",
    avatar: "T",
    replies: 14,
    upvotes: 42,
    time: "25 mins ago",
    badge: "Popular",
    courseLink: "/courses/3",
    courseTitle: "Full-Stack Web Development with Next.js 16",
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: "Understanding B-Tree vs GIN indexes in PostgreSQL: Real-world benchmark comparisons",
    category: "PostgreSQL",
    author: "Nafis Fuad",
    avatar: "N",
    replies: 28,
    upvotes: 67,
    time: "1 hour ago",
    badge: "Staff Pick",
    courseLink: "/courses/4",
    courseTitle: "PostgreSQL & Database Performance Tuning",
    createdAt: new Date().toISOString(),
  },
];

async function getDiscussionsData(): Promise<Discussion[]> {
  try {
    const res = await api.get<ApiResponse<Discussion[]>>("/api/community", {
      revalidate: 0,
    });
    return res.data;
  } catch (err) {
    console.error("Failed to fetch discussions from database API:", err);
    return FALLBACK_DISCUSSIONS;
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
  const [discussions, courses, signedIn] = await Promise.all([
    getDiscussionsData(),
    getCoursesList(),
    isAuthenticated(),
  ]);

  return (
    <CommunityBoard
      initialDiscussions={discussions}
      courses={courses}
      isAuthenticated={signedIn}
    />
  );
}
