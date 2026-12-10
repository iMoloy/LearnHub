import { PublicShell } from "@/components/public-shell";
import type { TopbarUser } from "@/components/topbar";
import type { CommandCourseItem } from "@/components/command-palette";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";
import type { Course, PaginatedResponse } from "@/types";

async function getCurrentUser(): Promise<TopbarUser | null> {
  const token = await getToken();
  if (!token) return null;

  try {
    const res = await api.get<{ success: true; data: TopbarUser }>(
      "/api/auth/me",
      { token, revalidate: 0 }
    );
    return res.data;
  } catch {
    return null;
  }
}

async function getCommandCourses(): Promise<CommandCourseItem[]> {
  try {
    const res = await api.get<PaginatedResponse<Course>>(
      "/api/courses?limit=50",
      { tags: ["courses"], revalidate: 120 }
    );
    return res.data.map((c) => ({
      id: c.id,
      title: c.title,
      category: c.category || "General",
    }));
  } catch {
    return [];
  }
}

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, courses] = await Promise.all([
    getCurrentUser(),
    getCommandCourses(),
  ]);

  return (
    <PublicShell user={user} courses={courses}>
      {children}
    </PublicShell>
  );
}
