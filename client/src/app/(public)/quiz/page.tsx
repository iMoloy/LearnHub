import type { Metadata } from "next";
import { QuizBoard } from "@/components/quiz-board";
import { api } from "@/lib/api";
import type { ApiResponse, Quiz } from "@/types";

export const metadata: Metadata = {
  title: "Quizzes & Assessments — LearnHub",
  description: "Test your skills with interactive topic quizzes and final assessments.",
};

const FALLBACK_QUIZZES: Quiz[] = [
  {
    id: 1,
    title: "UX Design Principles & Heuristic Evaluation",
    course: "Become a UX Designer in 2024",
    courseId: 1,
    questions: 15,
    duration: "20 mins",
    difficulty: "Beginner",
    passScore: "80%",
    status: "Completed",
    bestScore: "100%",
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: "Figma Auto Layout 5.0 & Responsive Constraints",
    course: "Mastering Figma: From Concept to Production",
    courseId: 2,
    questions: 12,
    duration: "15 mins",
    difficulty: "Intermediate",
    passScore: "75%",
    status: "Completed",
    bestScore: "92%",
    createdAt: new Date().toISOString(),
  },
];

async function getQuizzesData(): Promise<Quiz[]> {
  try {
    const res = await api.get<ApiResponse<Quiz[]>>("/api/quizzes", {
      revalidate: 60,
    });
    return res.data;
  } catch (err) {
    console.error("Failed to fetch quizzes from database API:", err);
    return FALLBACK_QUIZZES;
  }
}

export default async function QuizPage() {
  const quizzes = await getQuizzesData();
  return <QuizBoard quizzes={quizzes} />;
}
