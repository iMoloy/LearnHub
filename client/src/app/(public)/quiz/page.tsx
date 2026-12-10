import type { Metadata } from "next";
import { QuizBoard } from "@/components/quiz-board";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";
import type { ApiResponse, Quiz } from "@/types";

export const metadata: Metadata = {
  title: "Quizzes & Assessments — LearnHub",
  description:
    "Test your skills with interactive topic quizzes and earn certificates.",
};

async function getQuizzesData(token?: string): Promise<Quiz[]> {
  try {
    const res = await api.get<ApiResponse<Quiz[]>>("/api/quizzes", {
      token,
      revalidate: 0,
    });
    return res.data;
  } catch {
    return [];
  }
}

export default async function QuizPage() {
  const token = await getToken();
  const quizzes = await getQuizzesData(token ?? undefined);
  return <QuizBoard quizzes={quizzes} isAuthenticated={Boolean(token)} />;
}
