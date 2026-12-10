import { redirect } from "next/navigation";
import { AdminQuizStudio } from "@/components/admin-quiz-studio";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";
import type { AdminQuiz, ApiResponse, Course, PaginatedResponse } from "@/types";

export default async function AdminQuizzesPage() {
  const token = await getToken();
  if (!token) redirect("/admin/login");

  const [quizzesRes, coursesRes] = await Promise.allSettled([
    api.get<ApiResponse<AdminQuiz[]>>("/api/admin/quizzes", {
      token,
      revalidate: 0,
    }),
    api.get<PaginatedResponse<Course>>("/api/courses?limit=50&status=ALL", {
      token,
      revalidate: 0,
    }),
  ]);

  const quizzes = quizzesRes.status === "fulfilled" ? quizzesRes.value.data : [];
  const courses = coursesRes.status === "fulfilled" ? coursesRes.value.data : [];

  return <AdminQuizStudio initialQuizzes={quizzes} courses={courses} />;
}
