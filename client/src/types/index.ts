export type CourseLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type CourseStatus = "DRAFT" | "PUBLISHED";

export interface Course {
  id: number;
  title: string;
  description: string;
  price: string;
  thumbnailUrl: string;
  instructorName: string | null;
  duration: string | null;
  discountPercent: number | null;
  category: string;
  level: CourseLevel;
  status: CourseStatus;
  learningOutcomes?: string[];
  lectureCount?: number;
  enrollmentCount?: number;
  reviewCount?: number;
  avgRating?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface Lecture {
  id: number;
  courseId: number;
  title: string;
  description: string;
  videoUrl: string;
  durationMinutes?: number | null;
  position: number;
  createdAt: string;
}

export interface CourseReview {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  userName: string;
}

export interface CourseWithLectures extends Course {
  lectures: Lecture[];
  reviews?: CourseReview[];
  isEnrolled?: boolean;
  completedLectureIds?: number[];
}

export interface EnrollmentSummary {
  courseId: number;
  title: string;
  thumbnailUrl: string;
  instructorName: string | null;
  category: string;
  duration: string | null;
  totalLectures: number;
  completedLectures: number;
  percent: number;
  completedAt: string | null;
  enrolledAt: string;
  nextLectureId: number | null;
  nextLectureTitle: string | null;
}

export interface ApiResponse<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
}

export type ApiResult<T> = ApiResponse<T> | ApiError;

export interface PaginatedResponse<T> {
  success: true;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface Certificate {
  id: number;
  certCode: string;
  userId?: number | null;
  courseId?: number | null;
  recipientName: string;
  title: string;
  issuer: string;
  instructor: string;
  issueDate: string;
  grade: string;
  skills: string[];
  verified: boolean;
  credentialUrl?: string | null;
  createdAt: string;
}

export interface LearningProgress {
  id: number;
  courseId?: number | null;
  title: string;
  instructor: string;
  completedLectures: number;
  totalLectures: number;
  percent: number;
  status: string;
  lastWatched: string;
  timeSpent: string;
  createdAt: string;
}

export interface DiscussionReplyItem {
  id: number;
  authorName: string;
  authorAvatar: string;
  body: string;
  time: string;
  createdAt: string;
}

export interface Discussion {
  id: number;
  title: string;
  body: string;
  category: string;
  author: string;
  avatar: string;
  replies: number;
  upvotes: number;
  time: string;
  badge?: string | null;
  isPinned?: boolean;
  isSolved?: boolean;
  courseId?: number | null;
  courseLink?: string | null;
  courseTitle?: string | null;
  userHasUpvoted?: boolean;
  createdAt: string;
}

export interface DiscussionDetail extends Discussion {
  threadReplies: DiscussionReplyItem[];
}

export interface Quiz {
  id: number;
  title: string;
  course: string;
  courseId?: number | null;
  questions: number;
  duration: string;
  difficulty: string;
  passScore: string;
  status: string;
  bestScore?: string | null;
  createdAt: string;
}

export interface QuizQuestionItem {
  id: number;
  prompt: string;
  options: string[];
  position: number;
}

export interface QuizDetail {
  id: number;
  title: string;
  course: string;
  courseId?: number | null;
  duration: string;
  difficulty: string;
  passScore: string;
  questions: number;
  questionItems: QuizQuestionItem[];
  recentAttempts: Array<{
    id: number;
    scorePercent: number;
    correctCount: number;
    totalCount: number;
    passed: boolean;
    createdAt: string;
  }>;
}

export interface QuizAttemptResult {
  attemptId: number;
  scorePercent: number;
  correctCount: number;
  totalCount: number;
  passed: boolean;
  passScore: string;
  results: Array<{
    questionId: number;
    selectedIndex: number;
    correctIndex: number;
    isCorrect: boolean;
    explanation?: string | null;
  }>;
  certificateIssued?: { certCode: string } | null;
}

export interface AdminStats {
  totalCourses: number;
  publishedCourses: number;
  draftCourses: number;
  totalLectures: number;
  freeCourses: number;
  discountedCourses: number;
  totalUsers: number;
  totalEnrollments: number;
  totalCertificates: number;
  totalQuizzes: number;
  totalQuizAttempts: number;
  totalDiscussions: number;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "STUDENT";
  createdAt: string;
  enrollmentsCount: number;
  certificatesCount: number;
  quizAttemptsCount: number;
}

export interface AdminQuiz {
  id: number;
  title: string;
  course: string;
  courseId: number | null;
  questions: number;
  duration: string;
  difficulty: string;
  passScore: string;
  attemptsCount: number;
  questionItems: Array<{
    id: number;
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation?: string | null;
    position: number;
  }>;
}
