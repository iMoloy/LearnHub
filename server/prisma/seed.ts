import "dotenv/config";
import { CourseLevel, CourseStatus, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  if (
    process.env.NODE_ENV === "production" &&
    !process.argv.includes("--force")
  ) {
    throw new Error(
      "Refusing to run destructive seed in production without --force flag."
    );
  }

  const adminPasswordHash = await bcrypt.hash("Admin123!", 10);
  const studentPasswordHash = await bcrypt.hash("Student123!", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@learnhub.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@learnhub.com",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  const studentUser = await prisma.user.upsert({
    where: { email: "student@learnhub.com" },
    update: {},
    create: {
      name: "Tanvir Hasan",
      email: "student@learnhub.com",
      passwordHash: studentPasswordHash,
      role: "STUDENT",
    },
  });

  // Clear existing domain tables in dependency order
  await prisma.quizAttempt.deleteMany();
  await prisma.quizQuestion.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.discussionUpvote.deleteMany();
  await prisma.discussionReply.deleteMany();
  await prisma.discussion.deleteMany();
  await prisma.certificate.deleteMany();
  await prisma.courseReview.deleteMany();
  await prisma.lectureProgress.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.lecture.deleteMany();
  await prisma.course.deleteMany();

  const coursesData = [
    {
      title: "Become a UX Designer in 2024 (Beginner to Pro)",
      description:
        "Delve into the art and science of creating intuitive, user-centered designs that not only engage but also enhance the overall digital experience.",
      price: 89.0,
      discountPercent: 20,
      instructorName: "Eichiro D. Lucky",
      duration: "8hr 30min",
      category: "UI/UX Design",
      level: CourseLevel.BEGINNER,
      status: CourseStatus.PUBLISHED,
      learningOutcomes: [
        "Conduct user interviews and synthesize actionable personas",
        "Design clear information architecture and end-to-end user flows",
        "Build low-fidelity wireframes and interactive prototypes",
      ],
      thumbnailUrl: "https://i.ytimg.com/vi/c9Wg6Cb_YlU/hqdefault.jpg",
      lectures: [
        {
          title: "Introduction to UX Design Principles",
          description: "Core concepts of usability, user psychology, and design thinking.",
          videoUrl: "https://www.youtube.com/watch?v=c9Wg6Cb_YlU",
          durationMinutes: 24,
          position: 0,
        },
        {
          title: "User Research & Persona Mapping",
          description: "How to conduct user interviews, gather data, and create actionable user personas.",
          videoUrl: "https://www.youtube.com/watch?v=Ovj4hFxko7c",
          durationMinutes: 32,
          position: 1,
        },
        {
          title: "Information Architecture & User Flows",
          description: "Structuring content navigation and creating seamless end-to-end journey maps.",
          videoUrl: "https://www.youtube.com/watch?v=qpH7-KFWZRI",
          durationMinutes: 28,
          position: 2,
        },
        {
          title: "Low-Fidelity Wireframing & Prototyping",
          description: "Translating research insights into rapid clickable wireframes.",
          videoUrl: "https://www.youtube.com/watch?v=BrVnBdW6_rE",
          durationMinutes: 36,
          position: 3,
        },
      ],
    },
    {
      title: "Mastering Figma: From Concept to Production",
      description:
        "Learn auto-layout, design tokens, component variants, responsive grids, and design system architecture like a senior product designer.",
      price: 65.0,
      discountPercent: 25,
      instructorName: "Sarah Jenkins",
      duration: "10hr 15min",
      category: "UI/UX Design",
      level: CourseLevel.INTERMEDIATE,
      status: CourseStatus.PUBLISHED,
      learningOutcomes: [
        "Build fluid layouts with Auto Layout 5.0 and min/max constraints",
        "Architect scalable component libraries with interactive variants",
        "Publish semantic design tokens for light and dark themes",
      ],
      thumbnailUrl: "https://i.ytimg.com/vi/FTFaQWZBqQ8/hqdefault.jpg",
      lectures: [
        {
          title: "Figma Fundamentals & Canvas Navigation",
          description: "Layers, frames, vector networks, and essential shortcuts.",
          videoUrl: "https://www.youtube.com/watch?v=FTFaQWZBqQ8",
          durationMinutes: 22,
          position: 0,
        },
        {
          title: "Mastering Auto Layout 5.0",
          description: "Fluid responsive containers, min/max constraints, and wrapping.",
          videoUrl: "https://www.youtube.com/watch?v=wIuVvCuiJhU",
          durationMinutes: 35,
          position: 1,
        },
        {
          title: "Component Variants & Interactive States",
          description: "Building reusable UI components with hover, pressed, and disabled states.",
          videoUrl: "https://www.youtube.com/watch?v=pfaSUYaSgRo",
          durationMinutes: 30,
          position: 2,
        },
        {
          title: "Design Systems & Token Architecture",
          description: "Publishing shared libraries, semantic color systems, and typography tokens.",
          videoUrl: "https://www.youtube.com/watch?v=c9Wg6Cb_YlU",
          durationMinutes: 40,
          position: 3,
        },
      ],
    },
    {
      title: "Full-Stack Web Development with Next.js 16 & TypeScript",
      description:
        "Build high-performance web applications using App Router, React Server Components, Server Actions, and Tailwind CSS.",
      price: 99.0,
      discountPercent: 15,
      instructorName: "Alex Rivera",
      duration: "14hr 45min",
      category: "Web Development",
      level: CourseLevel.ADVANCED,
      status: CourseStatus.PUBLISHED,
      learningOutcomes: [
        "Master React Server Components and App Router caching",
        "Implement type-safe mutations using Server Actions and Zod",
        "Ship full-stack apps with streaming Suspense boundaries",
      ],
      thumbnailUrl: "https://i.ytimg.com/vi/wm5gMKuwSYk/hqdefault.jpg",
      lectures: [
        {
          title: "Next.js App Router Architecture",
          description: "Understanding the RSC mental model, layouts, and routing conventions.",
          videoUrl: "https://www.youtube.com/watch?v=wm5gMKuwSYk",
          durationMinutes: 42,
          position: 0,
        },
        {
          title: "Data Fetching & Cache Management",
          description: "Server-side fetch caching, revalidation tags, and dynamic rendering.",
          videoUrl: "https://www.youtube.com/watch?v=dDpZfOQBMaU",
          durationMinutes: 38,
          position: 1,
        },
        {
          title: "Server Actions & Form Mutations",
          description: "Mutating data safely with progressive enhancement and Zod validation.",
          videoUrl: "https://www.youtube.com/watch?v=SccSCuHhOw0",
          durationMinutes: 34,
          position: 2,
        },
      ],
    },
    {
      title: "PostgreSQL & Database Performance Tuning",
      description:
        "Master relational schema modeling, indexing strategies, connection pooling, and query execution plan analysis.",
      price: 0.0,
      discountPercent: null,
      instructorName: "David Chen",
      duration: "5hr 20min",
      category: "Databases",
      level: CourseLevel.INTERMEDIATE,
      status: CourseStatus.PUBLISHED,
      learningOutcomes: [
        "Model normalized schemas with foreign keys and cascade policies",
        "Choose between B-Tree, GIN, and GiST indexes effectively",
        "Eliminate slow sequential scans using EXPLAIN ANALYZE",
      ],
      thumbnailUrl: "https://i.ytimg.com/vi/qw--VYLpxG4/hqdefault.jpg",
      lectures: [
        {
          title: "Relational Schema Design & Constraints",
          description: "Foreign keys, cascading updates/deletes, and normalization rules.",
          videoUrl: "https://www.youtube.com/watch?v=qw--VYLpxG4",
          durationMinutes: 26,
          position: 0,
        },
        {
          title: "Targeted Indexing Strategies (B-Tree, GIN, GiST)",
          description: "How indexes work under the hood and avoiding index bloat.",
          videoUrl: "https://www.youtube.com/watch?v=-qNSXK7s7_w",
          durationMinutes: 31,
          position: 1,
        },
        {
          title: "EXPLAIN ANALYZE & Query Optimization",
          description: "Reading query plans, eliminating seq scans, and tuning joins.",
          videoUrl: "https://www.youtube.com/watch?v=P5N6W6f8hJg",
          durationMinutes: 29,
          position: 2,
        },
      ],
    },
    {
      title: "Modern Tailwind CSS: Crafting Beautiful SaaS Interfaces",
      description:
        "Learn modern utility-first CSS, dark mode design systems, micro-interactions, responsive navigation, and mobile-first layout patterns.",
      price: 45.0,
      discountPercent: 10,
      instructorName: "Elena Rostova",
      duration: "6hr 10min",
      category: "UI/UX Design",
      level: CourseLevel.BEGINNER,
      status: CourseStatus.PUBLISHED,
      learningOutcomes: [
        "Build responsive dashboard layouts with CSS Grid & Flexbox",
        "Configure CSS variables for instant Day & AMOLED dark themes",
        "Polish accessible focus states and subtle micro-interactions",
      ],
      thumbnailUrl: "https://i.ytimg.com/vi/lCxcTsOHrjo/hqdefault.jpg",
      lectures: [
        {
          title: "Tailwind CSS Layout Basics & Flexbox/Grid",
          description: "Building complex dashboard grids and flexible columns.",
          videoUrl: "https://www.youtube.com/watch?v=lCxcTsOHrjo",
          durationMinutes: 25,
          position: 0,
        },
        {
          title: "Dark Mode with CSS Variables & Tokens",
          description: "Implementing instant theme switches and AMOLED contrast.",
          videoUrl: "https://www.youtube.com/watch?v=21HuwjmuS7A",
          durationMinutes: 27,
          position: 1,
        },
        {
          title: "Polished UI Components & Micro-interactions",
          description: "Adding smooth transitions, hover states, and focus rings.",
          videoUrl: "https://www.youtube.com/watch?v=mr15Xzb1Ook",
          durationMinutes: 24,
          position: 2,
        },
      ],
    },
    {
      title: "Docker & Containerization for Modern Web Developers",
      description:
        "Package, distribute, and orchestrate containerized applications from local development setups to production Kubernetes clusters.",
      price: 59.0,
      discountPercent: 20,
      instructorName: "Marcus Vance",
      duration: "7hr 40min",
      category: "DevOps",
      level: CourseLevel.INTERMEDIATE,
      status: CourseStatus.PUBLISHED,
      learningOutcomes: [
        "Write slim multi-stage Dockerfiles for Node.js and Next.js",
        "Orchestrate multi-service stacks using Docker Compose",
        "Optimize layer caching for rapid CI/CD container builds",
      ],
      thumbnailUrl: "https://i.ytimg.com/vi/fqMOX6JJhGo/hqdefault.jpg",
      lectures: [
        {
          title: "Docker Architecture & Core Concepts",
          description: "Images, containers, daemon, and client communication.",
          videoUrl: "https://www.youtube.com/watch?v=fqMOX6JJhGo",
          durationMinutes: 30,
          position: 0,
        },
        {
          title: "Writing Production Multi-Stage Dockerfiles",
          description: "Minimizing image sizes and optimizing cache layers.",
          videoUrl: "https://www.youtube.com/watch?v=3c-iBn73dDE",
          durationMinutes: 33,
          position: 1,
        },
        {
          title: "Docker Compose for Local Full-Stack Environments",
          description: "Orchestrating Web, API, and Postgres multi-container stacks.",
          videoUrl: "https://www.youtube.com/watch?v=HG6yIjZapSA",
          durationMinutes: 28,
          position: 2,
        },
      ],
    },
    {
      title: "React 19 Deep Dive: Hooks, Actions & Concurrent Mode",
      description:
        "Explore the newest capabilities of React including useActionState, useOptimistic, server components, and asset preloading.",
      price: 75.0,
      discountPercent: 30,
      instructorName: "Maya Lin",
      duration: "9hr 15min",
      category: "Web Development",
      level: CourseLevel.INTERMEDIATE,
      status: CourseStatus.PUBLISHED,
      learningOutcomes: [
        "Simplify async form workflows with useActionState",
        "Deliver zero-latency UI feedback with useOptimistic",
        "Understand React Compiler and concurrent rendering patterns",
      ],
      thumbnailUrl: "https://i.ytimg.com/vi/bMknfKXIFA8/hqdefault.jpg",
      lectures: [
        {
          title: "What's New in React 19 Overview",
          description: "Summary of new primitives, compiler updates, and hooks.",
          videoUrl: "https://www.youtube.com/watch?v=bMknfKXIFA8",
          durationMinutes: 28,
          position: 0,
        },
        {
          title: "Mastering useActionState & Server Forms",
          description: "Simplifying form pending states, errors, and submissions.",
          videoUrl: "https://www.youtube.com/watch?v=8pDqJVdNa44",
          durationMinutes: 34,
          position: 1,
        },
        {
          title: "Optimistic UI Updates with useOptimistic",
          description: "Instant feedback for chat messages and interactive likes.",
          videoUrl: "https://www.youtube.com/watch?v=7kL_wPjB-D0",
          durationMinutes: 26,
          position: 2,
        },
      ],
    },
    {
      title: "RESTful API Engineering with Express & Clean Architecture",
      description:
        "Design modular, testable, and secure Node.js backend services adhering to MVC, repository patterns, and robust validation.",
      price: 52.0,
      discountPercent: null,
      instructorName: "Jason Cooper",
      duration: "8hr 50min",
      category: "Backend & APIs",
      level: CourseLevel.INTERMEDIATE,
      status: CourseStatus.PUBLISHED,
      learningOutcomes: [
        "Structure Express apps with clean separation of routes, controllers, and models",
        "Enforce runtime payload contracts with Zod validation middleware",
        "Secure endpoints with JWT authentication and rate limiting",
      ],
      thumbnailUrl: "https://i.ytimg.com/vi/Oe421EPjeBE/hqdefault.jpg",
      lectures: [
        {
          title: "Express Server Setup & Middleware Pipeline",
          description: "Handling requests, CORS, Helmet, compression, and error handlers.",
          videoUrl: "https://www.youtube.com/watch?v=Oe421EPjeBE",
          durationMinutes: 32,
          position: 0,
        },
        {
          title: "Route Handlers, Controllers & Service Layers",
          description: "Separating business logic from HTTP transport concerns.",
          videoUrl: "https://www.youtube.com/watch?v=SccSCuHhOw0",
          durationMinutes: 29,
          position: 1,
        },
        {
          title: "JWT Authentication & Role-based Authorization",
          description: "Protecting routes with middleware and httpOnly cookie storage.",
          videoUrl: "https://www.youtube.com/watch?v=mbsmsi7l3r4",
          durationMinutes: 35,
          position: 2,
        },
      ],
    },
    {
      title: "Complete Python Mastery: From Basics to Data Science",
      description:
        "Master Python programming syntax, object-oriented concepts, asynchronous programming, NumPy, Pandas, and automation scripts.",
      price: 0.0,
      discountPercent: null,
      instructorName: "Dr. Angela Barnes",
      duration: "18hr 30min",
      category: "Data & Python",
      level: CourseLevel.BEGINNER,
      status: CourseStatus.PUBLISHED,
      learningOutcomes: [
        "Write idiomatic Python using comprehensions and core data structures",
        "Design clean object-oriented classes and reusable modules",
        "Analyze and visualize real-world datasets with Pandas",
      ],
      thumbnailUrl: "https://i.ytimg.com/vi/_uQrJ0TkZlc/hqdefault.jpg",
      lectures: [
        {
          title: "Python Essentials & Data Structures",
          description: "Lists, tuples, dictionaries, sets, and comprehension patterns.",
          videoUrl: "https://www.youtube.com/watch?v=_uQrJ0TkZlc",
          durationMinutes: 40,
          position: 0,
        },
        {
          title: "Object-Oriented Programming & Classes",
          description: "Encapsulation, inheritance, polymorphism, and dunder methods.",
          videoUrl: "https://www.youtube.com/watch?v=JeznW_7DlB0",
          durationMinutes: 38,
          position: 1,
        },
        {
          title: "Data Analysis with Pandas & Matplotlib",
          description: "Reading datasets, cleaning dirty data, and visualizing trends.",
          videoUrl: "https://www.youtube.com/watch?v=vmEHCJofslg",
          durationMinutes: 45,
          position: 2,
        },
      ],
    },
    {
      title: "Web Security & Ethical Hacking Essentials",
      description:
        "Identify and defend against OWASP Top 10 vulnerabilities including SQL injection, Cross-Site Scripting (XSS), CSRF, and SSRF.",
      price: 85.0,
      discountPercent: 15,
      instructorName: "Samir K. Patel",
      duration: "11hr 20min",
      category: "Security",
      level: CourseLevel.ADVANCED,
      status: CourseStatus.PUBLISHED,
      learningOutcomes: [
        "Audit full-stack applications against OWASP Top 10 threats",
        "Prevent SQL injection and XSS with parameterized queries and CSP",
        "Harden session cookies with HttpOnly, SameSite, and strict headers",
      ],
      thumbnailUrl: "https://i.ytimg.com/vi/3Kq1MIfTWCE/hqdefault.jpg",
      lectures: [
        {
          title: "Understanding Web Vulnerabilities & Threat Models",
          description: "How modern web attack surfaces work and attacker mindset.",
          videoUrl: "https://www.youtube.com/watch?v=3Kq1MIfTWCE",
          durationMinutes: 35,
          position: 0,
        },
        {
          title: "Preventing SQL Injection & Parameterized Queries",
          description: "How injections happen and how ORMs protect databases.",
          videoUrl: "https://www.youtube.com/watch?v=2OPVViV-GQk",
          durationMinutes: 30,
          position: 1,
        },
        {
          title: "Securing Cookies, Headers & Content Security Policy (CSP)",
          description: "Configuring strict SameSite, HttpOnly, and strict CSP headers.",
          videoUrl: "https://www.youtube.com/watch?v=Qh_rVfO4k2A",
          durationMinutes: 32,
          position: 2,
        },
      ],
    },
    {
      title: "UI/UX Micro-Interactions & Motion Design",
      description:
        "Bring web interfaces to life with intentional, accessible CSS transitions, Framer Motion animations, and scroll-driven effects.",
      price: 49.0,
      discountPercent: 20,
      instructorName: "Chloe Dupont",
      duration: "5hr 45min",
      category: "UI/UX Design",
      level: CourseLevel.BEGINNER,
      status: CourseStatus.PUBLISHED,
      learningOutcomes: [
        "Craft meaningful motion timing curves and state feedback",
        "Respect prefers-reduced-motion for accessible animations",
        "Implement smooth route and layout transitions",
      ],
      thumbnailUrl: "https://i.ytimg.com/vi/z9bZufPHFLU/hqdefault.jpg",
      lectures: [
        {
          title: "Principles of Motion in Product Design",
          description: "Timing curves, anticipation, easing, and reduced motion accessibility.",
          videoUrl: "https://www.youtube.com/watch?v=z9bZufPHFLU",
          durationMinutes: 22,
          position: 0,
        },
        {
          title: "Interactive Button States & Feedback Animations",
          description: "Subtle micro-interactions that communicate system state.",
          videoUrl: "https://www.youtube.com/watch?v=yYn9p4K9j1o",
          durationMinutes: 25,
          position: 1,
        },
        {
          title: "Page Transitions & Layout Morphing",
          description: "Creating seamless view transitions across navigation routes.",
          videoUrl: "https://www.youtube.com/watch?v=znbca4iQyF0",
          durationMinutes: 28,
          position: 2,
        },
      ],
    },
    {
      title: "Git, GitHub & Collaborative Open-Source Workflows",
      description:
        "Master branching strategies, interactive rebasing, merge conflict resolution, pull request reviews, and GitHub Actions CI/CD pipelines.",
      price: 0.0,
      discountPercent: null,
      instructorName: "Nathan Cole",
      duration: "6hr 15min",
      category: "DevOps",
      level: CourseLevel.BEGINNER,
      status: CourseStatus.PUBLISHED,
      learningOutcomes: [
        "Understand Git internals including commits, trees, and reflog",
        "Maintain clean history with interactive rebase and conflict resolution",
        "Automate linting, testing, and builds with GitHub Actions",
      ],
      thumbnailUrl: "https://i.ytimg.com/vi/RGOj5yH7evk/hqdefault.jpg",
      lectures: [
        {
          title: "Git Fundamentals & Plumbing vs Porcelain",
          description: "Commits, trees, blobs, working directory, and staging area.",
          videoUrl: "https://www.youtube.com/watch?v=RGOj5yH7evk",
          durationMinutes: 30,
          position: 0,
        },
        {
          title: "Branching, Rebasing & Resolving Conflicts",
          description: "Clean linear git history, git rebase -i, and merge tools.",
          videoUrl: "https://www.youtube.com/watch?v=ecK3EnyGD8o",
          durationMinutes: 32,
          position: 1,
        },
        {
          title: "Automating Tests with GitHub Actions CI",
          description: "Writing YAML workflows to test and lint every pull request.",
          videoUrl: "https://www.youtube.com/watch?v=mFFXuXjVgkU",
          durationMinutes: 27,
          position: 2,
        },
      ],
    },
  ];

  const createdCourses = [];
  for (const course of coursesData) {
    const { lectures, ...courseFields } = course;
    const created = await prisma.course.create({
      data: {
        ...courseFields,
        lectures: {
          create: lectures,
        },
      },
      include: {
        lectures: { orderBy: { position: "asc" } },
      },
    });
    createdCourses.push(created);
  }

  // Enroll demo student in 4 courses (2 completed, 2 in progress)
  const uxCourse = createdCourses[0];
  const figmaCourse = createdCourses[1];
  const nextCourse = createdCourses[2];
  const pgCourse = createdCourses[3];

  await prisma.enrollment.createMany({
    data: [
      {
        userId: studentUser.id,
        courseId: uxCourse.id,
        paidAmount: 71.2,
        completedAt: new Date(Date.now() - 86400 * 1000 * 3),
      },
      {
        userId: studentUser.id,
        courseId: pgCourse.id,
        paidAmount: 0,
        completedAt: new Date(Date.now() - 86400 * 1000 * 1),
      },
      {
        userId: studentUser.id,
        courseId: figmaCourse.id,
        paidAmount: 48.75,
      },
      {
        userId: studentUser.id,
        courseId: nextCourse.id,
        paidAmount: 84.15,
      },
    ],
  });

  // Mark lectures completed for demo student
  const lectureProgressRows = [
    ...uxCourse.lectures.map((l) => ({ userId: studentUser.id, lectureId: l.id, completed: true })),
    ...pgCourse.lectures.map((l) => ({ userId: studentUser.id, lectureId: l.id, completed: true })),
    ...figmaCourse.lectures.slice(0, 2).map((l) => ({ userId: studentUser.id, lectureId: l.id, completed: true })),
    ...nextCourse.lectures.slice(0, 1).map((l) => ({ userId: studentUser.id, lectureId: l.id, completed: true })),
  ];
  await prisma.lectureProgress.createMany({ data: lectureProgressRows });

  // Seed Course Reviews
  await prisma.courseReview.createMany({
    data: [
      {
        userId: studentUser.id,
        courseId: uxCourse.id,
        rating: 5,
        comment: "Super clear explanation of user flows and persona research. Loved the pacing!",
      },
      {
        userId: adminUser.id,
        courseId: uxCourse.id,
        rating: 5,
        comment: "Great foundational curriculum for aspiring product designers.",
      },
      {
        userId: studentUser.id,
        courseId: pgCourse.id,
        rating: 5,
        comment: "The EXPLAIN ANALYZE breakdown immediately helped me fix a slow query in production.",
      },
      {
        userId: adminUser.id,
        courseId: nextCourse.id,
        rating: 5,
        comment: "Practical Server Actions and App Router caching patterns explained cleanly.",
      },
    ],
  });

  // Seed user-scoped Certificates for demo student
  await prisma.certificate.createMany({
    data: [
      {
        certCode: "CERT-UX-2024-01",
        userId: studentUser.id,
        courseId: uxCourse.id,
        recipientName: studentUser.name,
        title: uxCourse.title,
        issuer: "LearnHub Design Academy",
        instructor: uxCourse.instructorName ?? "LearnHub Faculty",
        issueDate: "November 2024",
        grade: "98% (High Distinction)",
        skills: ["User Research", "Wireframing", "Usability Testing", "Figma"],
        credentialUrl: "/certificates/CERT-UX-2024-01",
        verified: true,
      },
      {
        certCode: "CERT-PG-2024-03",
        userId: studentUser.id,
        courseId: pgCourse.id,
        recipientName: studentUser.name,
        title: pgCourse.title,
        issuer: "LearnHub Data Institute",
        instructor: pgCourse.instructorName ?? "LearnHub Faculty",
        issueDate: "December 2024",
        grade: "94% (Distinction)",
        skills: ["Query Tuning", "EXPLAIN ANALYZE", "B-Tree Indexes", "Neon Serverless"],
        credentialUrl: "/certificates/CERT-PG-2024-03",
        verified: true,
      },
    ],
  });

  // Seed Discussions with rich bodies and replies
  const discussionsSeed = [
    {
      title: "How to avoid layout shifts (CLS) when loading responsive images in Next.js 16?",
      body: "I'm rendering dynamic course thumbnails inside a 4-column responsive grid. Even with `next/image`, some cards jump slightly on slow 3G connections. Should I wrap them in an `aspect-video` container and pass `sizes` accurately?",
      category: "Web Development",
      author: "Tanvir Hasan",
      avatar: "T",
      authorId: studentUser.id,
      upvotes: 42,
      time: "25 mins ago",
      badge: "Popular",
      isPinned: true,
      isSolved: true,
      courseId: nextCourse.id,
      courseLink: `/courses/${nextCourse.id}`,
      courseTitle: nextCourse.title,
      initialReplies: [
        {
          authorId: adminUser.id,
          authorName: "Admin User",
          authorAvatar: "A",
          body: "Yes! Always lock the parent wrapper to `relative aspect-video` and use `fill` with accurate `sizes` breakpoints (e.g. `(max-width: 640px) 100vw, 25vw`) plus `priority` on above-the-fold cards.",
        },
      ],
    },
    {
      title: "Understanding B-Tree vs GIN indexes in PostgreSQL: Real-world benchmark comparisons",
      body: "When filtering text arrays like `skills` or JSONB payloads, B-Tree indexes aren't utilized by `@>` operators. Here are my notes from Lecture 2 comparing GIN index lookup speeds on 250k rows.",
      category: "Databases",
      author: "David Chen",
      avatar: "D",
      authorId: adminUser.id,
      upvotes: 67,
      time: "1 hour ago",
      badge: "Staff Pick",
      isPinned: false,
      isSolved: false,
      courseId: pgCourse.id,
      courseLink: `/courses/${pgCourse.id}`,
      courseTitle: pgCourse.title,
      initialReplies: [
        {
          authorId: studentUser.id,
          authorName: "Tanvir Hasan",
          authorAvatar: "T",
          body: "Super helpful! Adding `CREATE INDEX ... USING GIN` dropped our tag filter query from 48ms down to 1.4ms.",
        },
      ],
    },
    {
      title: "Best practice for structuring Figma Component Variants with Nested Auto-Layout",
      body: "How do you avoid bloated variant matrices when a button has size, tone, state, and optional leading/trailing icon?",
      category: "UI/UX Design",
      author: "Tanvir Hasan",
      avatar: "T",
      authorId: studentUser.id,
      upvotes: 35,
      time: "3 hours ago",
      badge: "Solved",
      isPinned: false,
      isSolved: true,
      courseId: figmaCourse.id,
      courseLink: `/courses/${figmaCourse.id}`,
      courseTitle: figmaCourse.title,
      initialReplies: [
        {
          authorId: adminUser.id,
          authorName: "Admin User",
          authorAvatar: "A",
          body: "Use Boolean and Instance Swap component properties for icons instead of multiplying variants for every icon combination.",
        },
      ],
    },
    {
      title: "JWT token in HttpOnly cookie vs localStorage: Security analysis against XSS attacks",
      body: "In our RESTful API + Next.js App Router setup, keeping the JWT inside an `HttpOnly`, `SameSite=Lax` cookie prevents client-side JS from ever reading the token.",
      category: "Security",
      author: "Admin User",
      avatar: "A",
      authorId: adminUser.id,
      upvotes: 89,
      time: "14 hours ago",
      badge: "Staff Pick",
      isPinned: false,
      isSolved: true,
      courseId: createdCourses[9].id,
      courseLink: `/courses/${createdCourses[9].id}`,
      courseTitle: createdCourses[9].title,
      initialReplies: [],
    },
    {
      title: "Multi-stage Docker build for Next.js standalone output: Saving 90% disk space",
      body: "Enable `output: 'standalone'` in `next.config.ts` and copy only `.next/standalone` + `.next/static` into the runner stage for tiny production images.",
      category: "DevOps",
      author: "Admin User",
      avatar: "A",
      authorId: adminUser.id,
      upvotes: 53,
      time: "1 day ago",
      badge: "Discussion",
      isPinned: false,
      isSolved: false,
      courseId: createdCourses[5].id,
      courseLink: `/courses/${createdCourses[5].id}`,
      courseTitle: createdCourses[5].title,
      initialReplies: [],
    },
  ];

  for (const d of discussionsSeed) {
    const { initialReplies, ...discFields } = d;
    await prisma.discussion.create({
      data: {
        ...discFields,
        replies: initialReplies.length,
        discussionReplies: {
          create: initialReplies,
        },
      },
    });
  }

  // Seed Quizzes with real QuizQuestion items
  const quizTemplates = [
    {
      title: "UX Design Principles & Heuristic Evaluation",
      course: uxCourse.title,
      courseId: uxCourse.id,
      duration: "15 mins",
      difficulty: "Beginner",
      passScore: "80%",
      questions: [
        {
          prompt: "Which Nielsen heuristic primarily prevents users from making costly mistakes?",
          options: [
            "Error prevention & clear confirmations",
            "Increasing decorative animations",
            "Hiding secondary navigation labels",
            "Removing keyboard focus outlines",
          ],
          correctIndex: 0,
          explanation: "Proactive constraints and confirmation dialogs prevent errors before they occur.",
        },
        {
          prompt: "What is the primary goal of a user persona?",
          options: [
            "To list every database table in the backend",
            "To synthesize user research into a shared empathy model for design decisions",
            "To replace usability testing completely",
            "To define CSS grid breakpoints",
          ],
          correctIndex: 1,
          explanation: "Personas represent real user goals, pain points, and behaviors discovered in research.",
        },
        {
          prompt: "Why start with low-fidelity wireframes before high-fidelity mockups?",
          options: [
            "They allow rapid iteration on structure and flows without visual distraction",
            "Browsers can render wireframes directly as production HTML",
            "They eliminate the need for typography",
            "They increase visual polish prematurely",
          ],
          correctIndex: 0,
          explanation: "Low-fidelity wireframes keep feedback focused on hierarchy and task completion.",
        },
        {
          prompt: "What does Information Architecture (IA) organize?",
          options: [
            "Server memory allocation",
            "Content hierarchy, labeling, and navigation pathways",
            "JWT signing algorithms",
            "SQL connection pools",
          ],
          correctIndex: 1,
          explanation: "IA ensures users can find information intuitively and predict where actions live.",
        },
        {
          prompt: "Which metric best measures whether users can complete a core task unassisted?",
          options: [
            "Task success rate",
            "Total CSS file size",
            "Number of font weights used",
            "Database CPU utilization",
          ],
          correctIndex: 0,
          explanation: "Task success rate directly evaluates functional usability during testing.",
        },
      ],
    },
    {
      title: "Figma Auto Layout 5.0 & Design Tokens",
      course: figmaCourse.title,
      courseId: figmaCourse.id,
      duration: "15 mins",
      difficulty: "Intermediate",
      passScore: "75%",
      questions: [
        {
          prompt: "What does Auto Layout in Figma help achieve?",
          options: [
            "Static pixel-locked frames only",
            "Responsive spacing, padding, and dynamic resizing behavior",
            "Database schema generation",
            "Automatic audio transcription",
          ],
          correctIndex: 1,
          explanation: "Auto Layout mimics CSS Flexbox so components adapt gracefully to content changes.",
        },
        {
          prompt: "Why are semantic design tokens useful in a component library?",
          options: [
            "They centralize colors, spacing, and typography roles across themes",
            "They replace HTML semantics",
            "They bypass accessibility contrast checks",
            "They disable dark mode rendering",
          ],
          correctIndex: 0,
          explanation: "Semantic tokens map intent (e.g., surface-primary) to light and dark palette values.",
        },
        {
          prompt: "Which Figma feature avoids duplicating variants for optional icons?",
          options: [
            "Boolean & Instance Swap component properties",
            "Flattening all layers to SVG",
            "Detaching instances manually",
            "Using raster PNG exports",
          ],
          correctIndex: 0,
          explanation: "Component properties keep variant matrices small and maintainable.",
        },
        {
          prompt: "What resizing behavior makes a child card fill available container width?",
          options: ["Fixed width", "Hug contents", "Fill container", "Lock aspect ratio"],
          correctIndex: 2,
          explanation: "Fill container stretches the child across the parent Auto Layout axis.",
        },
      ],
    },
    {
      title: "Next.js App Router, RSC & Cache Boundaries",
      course: nextCourse.title,
      courseId: nextCourse.id,
      duration: "20 mins",
      difficulty: "Advanced",
      passScore: "80%",
      questions: [
        {
          prompt: "In Next.js App Router, where do React Server Components execute?",
          options: [
            "Only inside the user's browser",
            "On the server, streaming rendered UI without shipping component JS",
            "Inside CSS stylesheets",
            "Only inside Web Workers",
          ],
          correctIndex: 1,
          explanation: "RSCs run strictly on the server, keeping client JS bundles lean.",
        },
        {
          prompt: "How do you invalidate tagged cached fetches after a Server Action mutation?",
          options: [
            "Call updateTag or revalidateTag / revalidatePath",
            "Delete node_modules",
            "Disable HTTPS",
            "Clear localStorage only",
          ],
          correctIndex: 0,
          explanation: "Next.js cache invalidation APIs purge stale server-rendered entries immediately.",
        },
        {
          prompt: "Why wrap async client hooks like useSearchParams() in Suspense?",
          options: [
            "To allow static/streaming rendering without blocking the full route shell",
            "To disable TypeScript checks",
            "To prevent CSS from loading",
            "To bypass authentication",
          ],
          correctIndex: 0,
          explanation: "Suspense isolates dynamic search-param reading from static layout shells.",
        },
        {
          prompt: "Why store session JWTs in HttpOnly cookies instead of localStorage?",
          options: [
            "HttpOnly cookies are unreadable by client JS, mitigating XSS token theft",
            "localStorage cannot hold ASCII strings",
            "Cookies bypass TLS encryption",
            "HttpOnly cookies automatically hash passwords",
          ],
          correctIndex: 0,
          explanation: "Even if XSS occurs, attackers cannot read HttpOnly cookies via document.cookie.",
        },
        {
          prompt: "Which Next.js file handles route-segment loading UI automatically?",
          options: ["loading.tsx", "proxy.ts", "robots.txt", "package.json"],
          correctIndex: 0,
          explanation: "loading.tsx automatically wraps page.tsx in a React Suspense boundary.",
        },
      ],
    },
    {
      title: "PostgreSQL Indexing, EXPLAIN & Performance",
      course: pgCourse.title,
      courseId: pgCourse.id,
      duration: "20 mins",
      difficulty: "Advanced",
      passScore: "80%",
      questions: [
        {
          prompt: "Which command shows the actual execution plan and timings of a PostgreSQL query?",
          options: ["SHOW TABLES", "EXPLAIN ANALYZE", "DESCRIBE QUERY", "CHECK INDEX"],
          correctIndex: 1,
          explanation: "EXPLAIN ANALYZE executes the query and reports real row counts and timings.",
        },
        {
          prompt: "What is a GIN index in PostgreSQL commonly optimized for?",
          options: [
            "Array, JSONB, and full-text search lookups",
            "Storing binary video streams",
            "Replacing primary keys",
            "Disabling foreign key constraints",
          ],
          correctIndex: 0,
          explanation: "Generalized Inverted Indexes excel at indexing composite values like arrays and JSONB.",
        },
        {
          prompt: "Why use connection pooling (e.g. Neon Pooler) in serverless apps?",
          options: [
            "To reuse connections and avoid exhausting max PostgreSQL connections",
            "To eliminate SQL injection without parameterized queries",
            "To store CSS files in PostgreSQL",
            "To disable transactions",
          ],
          correctIndex: 0,
          explanation: "Serverless bursts can open hundreds of connections; pooling multiplexes them safely.",
        },
        {
          prompt: "What does `onDelete: Cascade` do on a Prisma foreign key relation?",
          options: [
            "Automatically deletes dependent child rows when the parent row is deleted",
            "Prevents deleting any row in the table",
            "Encrypts the column",
            "Creates a duplicate backup table",
          ],
          correctIndex: 0,
          explanation: "Cascading deletes maintain referential integrity cleanly.",
        },
      ],
    },
    {
      title: "RESTful API Engineering & OWASP Security",
      course: createdCourses[7].title,
      courseId: createdCourses[7].id,
      duration: "15 mins",
      difficulty: "Intermediate",
      passScore: "75%",
      questions: [
        {
          prompt: "What is the main benefit of Zod schema validation on Express API routes?",
          options: [
            "It replaces PostgreSQL completely",
            "It enforces runtime type-safe input validation and strips unexpected fields",
            "It compiles TypeScript into Python",
            "It disables CORS checks",
          ],
          correctIndex: 1,
          explanation: "Zod validates untrusted HTTP payloads at runtime and guarantees typed req.body.",
        },
        {
          prompt: "Which HTTP status code indicates a valid request lacks required role permissions?",
          options: ["401 Unauthorized", "403 Forbidden", "404 Not Found", "500 Internal Error"],
          correctIndex: 1,
          explanation: "401 means unauthenticated; 403 means authenticated but lacking authorization.",
        },
        {
          prompt: "Why configure `helmet()` and `express-rate-limit` on Express APIs?",
          options: [
            "To harden security headers and throttle brute-force or abusive traffic",
            "To render React templates",
            "To disable JSON parsing",
            "To bypass TLS certificates",
          ],
          correctIndex: 0,
          explanation: "Helmet sets defensive HTTP headers while rate limiting protects auth and API endpoints.",
        },
        {
          prompt: "How do parameterized queries / Prisma prevent SQL injection?",
          options: [
            "By separating SQL command structure from user-supplied literal values",
            "By stripping all spaces from passwords",
            "By encoding requests in Base64",
            "By disabling indexes",
          ],
          correctIndex: 0,
          explanation: "Bound parameters are never parsed as executable SQL syntax.",
        },
      ],
    },
  ];

  const createdQuizzes = [];
  for (const qt of quizTemplates) {
    const q = await prisma.quiz.create({
      data: {
        title: qt.title,
        course: qt.course,
        courseId: qt.courseId,
        questions: qt.questions.length,
        duration: qt.duration,
        difficulty: qt.difficulty,
        passScore: qt.passScore,
        status: "Available",
        questionItems: {
          create: qt.questions.map((item, idx) => ({
            prompt: item.prompt,
            options: item.options,
            correctIndex: item.correctIndex,
            explanation: item.explanation,
            position: idx,
          })),
        },
      },
    });
    createdQuizzes.push(q);
  }

  // Record realistic quiz attempts for demo student on first & fourth quiz
  await prisma.quizAttempt.createMany({
    data: [
      {
        quizId: createdQuizzes[0].id,
        userId: studentUser.id,
        scorePercent: 100,
        correctCount: 5,
        totalCount: 5,
        passed: true,
        answers: { 0: 0, 1: 1, 2: 0, 3: 1, 4: 0 },
      },
      {
        quizId: createdQuizzes[3].id,
        userId: studentUser.id,
        scorePercent: 100,
        correctCount: 4,
        totalCount: 4,
        passed: true,
        answers: { 0: 1, 1: 0, 2: 0, 3: 0 },
      },
    ],
  });

  console.log(
    "Seeded users, courses, lectures, enrollments, progress, reviews, certificates, discussions, replies, quizzes, and attempts."
  );
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
