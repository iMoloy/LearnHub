# 🎓 LearnHub — Enterprise-Grade Learning Management System (LMS)

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-blue?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Express.js](https://img.shields.io/badge/Express.js-4.21-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon_Cloud-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://neon.tech/)
[![Prisma](https://img.shields.io/badge/Prisma_ORM-6.5+-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)

A modern, full-stack Learning Management System (LMS) monorepo built with **Next.js 16 (App Router + RSC)**, **Tailwind CSS v4**, **Express.js + TypeScript**, and **Neon Serverless PostgreSQL** with **Prisma ORM**.

---

## 🌐 Live Deployments

| Component | Platform | URL |
| :--- | :--- | :--- |
| **Frontend Web App** | Vercel | [https://learnhub-learning.vercel.app](https://learnhub-learning.vercel.app) |
| **Backend REST API** | Render | [https://learnhub-k5jp.onrender.com](https://learnhub-k5jp.onrender.com) |
| **API Health Check** | Render | [https://learnhub-k5jp.onrender.com/api/health](https://learnhub-k5jp.onrender.com/api/health) |
| **Database** | Neon Cloud | Serverless PostgreSQL (Singapore `ap-southeast-1`) |

---

## 🚀 Key Features

### 🎓 1. Student Portal & Learning Experience
- **Dynamic Course Catalog (`/`, `/courses`):** Browse courses with live search, pricing filters (`All`, `Free`, `Paid`, `On Sale`), sorting (`Newest`, `Price: Low to High`, `Price: High to Low`), pagination, lecture counts, and discount badges.
- **Interactive Course Details (`/courses/[id]`):** Curriculum outlines, instructor metadata, discount pricing breakdown, and collapsible lecture accordions.
- **Click-to-Load YouTube Facade Player:** Defers iframe loading until user interaction and embeds via `youtube-nocookie.com` for improved performance and privacy.
- **Certificates & Verification (`/certificates`, `/certificates/[certCode]`):** Credential tracking with distinction grades, verifiable credential codes, and printable certificate views (`Print / Save PDF`).
- **Learning Progress Tracker (`/progress`):** Progress bars, lecture completion counts, status indicators, and study duration tracking.
- **Community Forum (`/community`):** Topic filtering, authenticated discussion posting (optionally linked to a course), and authenticated upvoting.
- **Interactive Skill Quizzes (`/quiz`):** Topic assessments categorized by difficulty (`Beginner`, `Intermediate`, `Advanced`) with an interactive quiz runner, instant scoring, and retake support.
- **User Profile (`/profile`):** Dedicated profile page with display name updates via `PATCH /api/auth/me`.

### 🛡️ 2. Authentication, Authorization & Security
- **Unified 3-Way Auth Hub (`/auth`):**
  - **Student Login:** Email & password sign-in backed by JWT sessions.
  - **Student Registration:** Account creation with Zod schema validation.
  - **Administrator Portal:** Admin sign-in tab (and `/admin/login`) routing `ADMIN` accounts directly to `/admin`.
- **Google OAuth 2.0 Integration (`/api/auth/google` & `/api/auth/google/callback`):** CSRF state cookie validation, dynamic origin-aware `redirectUri` fallback, automatic `STUDENT` role provisioning (or `ADMIN` promotion via `ADMIN_EMAILS`).
- **Security Hardening:**
  - `HttpOnly`, `SameSite=Lax` (and `Secure` in production) session cookies (`SESSION_COOKIE_NAME`, default `learnhub_token`).
  - Backend `helmet`, `compression`, Zod request validation, bcrypt password hashing (10 rounds), and dual `express-rate-limit` policies (`100 req / 15 min` on `/api`, `10 req / 15 min` on `/api/auth/{register,login,google}`).
  - Frontend HTTP security headers in `client/next.config.ts` (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `X-Robots-Tag: noindex, nofollow` on `/admin/*`).

### ⚙️ 3. Administrator Dashboard (`/admin`)
- **Overview Metrics:** Live summary cards for Total Courses, Total Lectures, Free Courses, and On Discount courses.
- **Full Course CRUD:** Create, edit, preview, and delete courses with HTTPS thumbnail validation, pricing, and discount percentage support.
- **Relational Lecture CRUD & Reordering:** Inline lecture creation, editing, deletion, YouTube URL validation, and position reordering within each course.
- **On-Demand Cache Invalidation:** Next.js Server Actions trigger `updateTag` / `revalidatePath` so catalog and course pages reflect changes immediately.
- **Multi-Layer Admin Guard:** Protected at the edge by `client/src/proxy.ts` and verified on the server in `client/src/app/admin/(dashboard)/layout.tsx`.

### 🎨 4. Design System & Accessibility
- **Day & AMOLED Pure Black Theme:** Switch between Day mode (`#f8f9fa` / `#ffffff`) and pure AMOLED dark mode (`#000000` / `#1f1f1f`) across both the student portal and admin dashboard via an SSR-safe `useSyncExternalStore` theme toggle.
- **Collapsible Sidebar & Responsive Layout:** Smooth sidebar rail toggle (`«` / `»`), custom SVG navigation icons, 44px+ touch targets (`min-h-11`), and responsive tables/cards for mobile viewports.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    subgraph Client ["Frontend (Next.js 16 App Router)"]
        UI[RSC Pages & Views]
        SA[Server Actions]
        Proxy[Proxy Guard & OAuth Routes]
    end

    subgraph Backend ["Backend (Node.js + Express + TypeScript)"]
        Routes[API Routes /api]
        RateLimit[Rate Limiters & Helmet]
        Validators[Zod Schema Validation]
        AuthMid[JWT Auth & Admin Guard]
        Controllers[Controllers]
        Models[Models Layer]
    end

    subgraph Database ["Cloud Database (Neon PostgreSQL)"]
        Prisma[Prisma ORM 6.5+]
        NeonPool[Neon Connection Pooler]
        DB[(PostgreSQL Database)]
    end

    UI --> Proxy
    Proxy --> Routes
    SA --> Routes
    Routes --> RateLimit --> Validators --> AuthMid --> Controllers --> Models --> Prisma
    Prisma --> NeonPool --> DB
```

---

## 📂 Monorepo Project Structure

```text
LearnHub/
├── client/                                 # Next.js 16 App Router Frontend
│   ├── src/
│   │   ├── actions/                        # Server Actions (auth, course, lecture, portal)
│   │   ├── app/
│   │   │   ├── (auth)/auth/                # Unified 3-way Auth page (/auth)
│   │   │   ├── (public)/                   # Student Portal (/, /courses, /courses/[id],
│   │   │   │                               # /certificates, /certificates/[certCode],
│   │   │   │                               # /progress, /community, /quiz, /profile)
│   │   │   ├── admin/                      # Admin Login & Protected Dashboard (/admin/*)
│   │   │   └── api/auth/google/            # Google OAuth init & callback handlers
│   │   ├── components/                     # UI components (Sidebar, Topbar, VideoPlayer,
│   │   │                                   # CourseCard, CourseFilters, QuizBoard,
│   │   │                                   # CommunityBoard, Admin forms & lists, etc.)
│   │   ├── lib/                            # API client, session helpers, YouTube utilities
│   │   ├── types/                          # Shared TypeScript definitions
│   │   └── proxy.ts                        # Next.js 16 request proxy guarding /admin/*
│   ├── next.config.ts                      # Security headers, CSP, and image domains
│   ├── .env.example
│   └── package.json
│
├── server/                                 # Express.js TypeScript Backend
│   ├── prisma/
│   │   ├── schema.prisma                   # Prisma models & Neon pooled/unpooled config
│   │   └── seed.ts                         # Database seed (Admin, courses, lectures, portal data)
│   ├── src/
│   │   ├── config/                         # Prisma client & Zod-validated env config
│   │   ├── controllers/                    # Request handlers (auth, course, lecture, portal)
│   │   ├── middleware/                     # Rate limiters, Zod validator, JWT/admin guards, errors
│   │   ├── models/                         # Data access layer (user, course, lecture)
│   │   ├── routes/                         # Express routers mounted under /api
│   │   ├── utils/                          # AppError, JWT helpers, asyncHandler
│   │   ├── validators/                     # Zod schemas (auth, course, lecture)
│   │   ├── app.ts                          # Express app setup
│   │   └── server.ts                       # HTTP server entrypoint
│   ├── tests/                              # Node test runner unit tests (auth, validators)
│   ├── .env.example
│   └── package.json
│
├── neon.ts                                 # Neon branch policy configuration (@neon/config)
├── package.json                            # Root monorepo scripts (dev, build, lint, typecheck, test)
├── pnpm-workspace.yaml                     # pnpm workspace definition (client, server)
└── README.md
```

---

## 🗄️ Database Schema (Neon PostgreSQL)

| Model | Description | Key Fields |
| :--- | :--- | :--- |
| **`User`** | Platform accounts | `id`, `name`, `email`, `passwordHash`, `googleId`, `role` (`STUDENT` / `ADMIN`), `createdAt` |
| **`Course`** | Published courses | `id`, `title`, `description`, `price`, `thumbnailUrl`, `instructorName`, `duration`, `discountPercent`, `createdAt`, `updatedAt` |
| **`Lecture`** | Video curriculum | `id`, `courseId`, `title`, `description`, `videoUrl`, `position`, `createdAt` (Cascade delete with `Course`) |
| **`Certificate`** | Earned credentials | `id`, `certCode`, `title`, `issuer`, `instructor`, `issueDate`, `grade`, `skills`, `verified`, `credentialUrl` |
| **`LearningProgress`** | Course progress records | `id`, `courseId`, `title`, `instructor`, `completedLectures`, `totalLectures`, `percent`, `status`, `lastWatched`, `timeSpent` |
| **`Discussion`** | Community forum posts | `id`, `title`, `category`, `author`, `avatar`, `replies`, `upvotes`, `time`, `badge`, `courseLink`, `courseTitle` |
| **`Quiz`** | Topic assessments | `id`, `title`, `course`, `courseId`, `questions`, `duration`, `difficulty`, `passScore`, `status`, `bestScore` |

---

## 📡 RESTful API Endpoints

All routes are mounted under `/api`.

### 🔐 Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new student account | ❌ Public *(rate-limited)* |
| `POST` | `/api/auth/login` | Login with email & password | ❌ Public *(rate-limited)* |
| `POST` | `/api/auth/google` | Google OAuth authorization code exchange | ❌ Public *(rate-limited)* |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | ✅ Bearer JWT |
| `PATCH` | `/api/auth/me` | Update authenticated user's display name | ✅ Bearer JWT |

### 📚 Courses & Lectures
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/courses` | List courses (`page`, `limit`, `search`, `pricing`, `sort`) | ❌ Public |
| `GET` | `/api/courses/:id` | Get course details with ordered lectures | ❌ Public |
| `POST` | `/api/courses` | Create a new course | 👑 Admin Only |
| `PUT` | `/api/courses/:id` | Update course metadata | 👑 Admin Only |
| `DELETE` | `/api/courses/:id` | Delete course & cascade lectures | 👑 Admin Only |
| `GET` | `/api/courses/:courseId/lectures` | List lectures for a course | ❌ Public |
| `POST` | `/api/courses/:courseId/lectures` | Add a lecture to a course | 👑 Admin Only |
| `PUT` | `/api/courses/:courseId/lectures/reorder` | Reorder lectures within a course | 👑 Admin Only |
| `PUT` | `/api/lectures/:id` | Update lecture details | 👑 Admin Only |
| `DELETE` | `/api/lectures/:id` | Delete a specific lecture | 👑 Admin Only |

### 🏆 Portals & Health
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/certificates` | Fetch verified certificates list | ❌ Public |
| `GET` | `/api/certificates/:certCode` | Verify a single certificate by code | ❌ Public |
| `GET` | `/api/progress` | Fetch course learning progress | ❌ Public |
| `GET` | `/api/community` | Fetch forum discussions | ❌ Public |
| `POST` | `/api/community` | Create a new forum discussion | ✅ Bearer JWT |
| `POST` | `/api/community/:id/upvote` | Upvote a forum discussion | ✅ Bearer JWT |
| `GET` | `/api/quizzes` | Fetch available & completed quizzes | ❌ Public |
| `GET` | `/api/health` | Server health check | ❌ Public |

---

## 🛠️ Local Development Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v20.x or v22.x LTS)
- [pnpm](https://pnpm.io/) (`corepack enable && corepack prepare pnpm@latest --activate`)
- PostgreSQL database instance (Local or [Neon Serverless](https://neon.tech))

### 1. Clone & Install Workspace Dependencies
```bash
git clone https://github.com/iMoloy/LearnHub.git
cd LearnHub
pnpm install
```

### 2. Configure Backend (`server/.env`)
```bash
cp server/.env.example server/.env
```
Update `server/.env` with your PostgreSQL connection strings (`DATABASE_URL` and `DATABASE_URL_UNPOOLED` for Prisma `directUrl`), `JWT_SECRET` (at least 16 characters), `FRONTEND_URL`, and optional Google OAuth credentials.

Then push the Prisma schema and seed the database:
```bash
pnpm --filter learnhub-server exec prisma db push
pnpm --filter learnhub-server prisma:seed
```
> **Note:** `server/prisma/seed.ts` clears and reseeds non-user tables and refuses to run when `NODE_ENV=production` unless `--force` is passed.

### 3. Configure Frontend (`client/.env.local`)
```bash
cp client/.env.example client/.env.local
```
Ensure `API_URL=http://localhost:4000` (and Google OAuth variables if testing Google Sign-In locally).

### 4. Run Development Servers
Start the backend and frontend in separate terminals from the repository root:
```bash
# Terminal 1 — Express API (http://localhost:4000)
pnpm dev:server

# Terminal 2 — Next.js App (http://localhost:3000)
pnpm dev:client
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Scripts & Testing

Run workspace tasks directly from the repository root:

| Command | Description |
| :--- | :--- |
| `pnpm dev:server` | Start Express backend in watch mode (`tsx watch`) |
| `pnpm dev:client` | Start Next.js frontend dev server |
| `pnpm build` | Build server (`prisma generate && tsc`) and client (`next build`) |
| `pnpm typecheck` | Run TypeScript typechecking across both `server` and `client` |
| `pnpm lint` | Run ESLint on `client` |
| `pnpm test` | Run backend unit tests (`tsx --test tests/*.test.ts`) covering JWT/auth middleware and Zod validators |

---

## 🔑 Demo & Test Credentials

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@learnhub.com` | `Admin123!` | Full Admin Dashboard (`/admin`) + Course/Lecture CRUD |
| **Student** | *(Register any email or Continue with Google)* | *(Your Password)* | Student Portal (`/`, `/courses`, `/community`, `/profile`, etc.) |

---

## 🚢 Deployment Guide

### Backend on [Render](https://render.com)
1. Create a new **Web Service** on Render and connect `iMoloy/LearnHub`.
2. Configure build settings:
   - **Root Directory:** `server`
   - **Runtime:** `Node`
   - **Build Command:** `pnpm install && pnpm build`
   - **Start Command:** `pnpm start`
3. Configure Environment Variables:
   - `NODE_ENV`: `production`
   - `PORT`: `4000` *(or Render-assigned port)*
   - `DATABASE_URL`: Pooled Neon PostgreSQL connection string
   - `DATABASE_URL_UNPOOLED`: Direct unpooled Neon connection string (used by Prisma `directUrl`)
   - `JWT_SECRET`: Secure random string (16+ chars, 64 chars recommended)
   - `JWT_EXPIRES_IN`: `7d`
   - `FRONTEND_URL`: Vercel frontend URL (supports comma-separated origins for CORS)
   - `ADMIN_EMAILS`: Comma-separated admin emails (e.g. `admin@learnhub.com`)
   - `GOOGLE_CLIENT_ID`: Google OAuth Client ID
   - `GOOGLE_CLIENT_SECRET`: Google OAuth Client Secret
   - `GOOGLE_REDIRECT_URI`: Optional fallback callback URL (e.g. `https://your-domain.vercel.app/api/auth/google/callback`)

### Frontend on [Vercel](https://vercel.com)
1. Import `iMoloy/LearnHub` into Vercel.
2. Configure project settings:
   - **Root Directory:** `client`
   - **Framework Preset:** `Next.js`
3. Configure Environment Variables:
   - `API_URL`: Render backend URL (e.g. `https://learnhub-k5jp.onrender.com`)
   - `SESSION_COOKIE_NAME`: `learnhub_token`
   - `GOOGLE_CLIENT_ID`: Google OAuth Client ID
   - `GOOGLE_REDIRECT_URI`: `https://your-domain.vercel.app/api/auth/google/callback`

---

## 📄 License

This project is open-source under the MIT License.
