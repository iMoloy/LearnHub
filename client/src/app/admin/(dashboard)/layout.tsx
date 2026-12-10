import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logoutAction } from "@/actions/auth";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";

export const metadata: Metadata = {
  title: { default: "Admin — LearnHub", template: "%s | Admin · LearnHub" },
  robots: { index: false, follow: false },
};

async function checkAdmin(): Promise<boolean> {
  const token = await getToken();
  if (!token) return false;
  try {
    const res = await api.get<{ success: true; data: { role: string } }>(
      "/api/auth/me",
      { token, revalidate: 0 }
    );
    return res.data.role === "ADMIN";
  } catch {
    return false;
  }
}

const ADMIN_NAV = [
  { label: "Courses", href: "/admin" },
  { label: "Quizzes", href: "/admin/quizzes" },
  { label: "Users", href: "/admin/users" },
  { label: "Community", href: "/admin/community" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAdmin = await checkAdmin();
  if (!isAdmin) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-black transition-colors">
      <header className="fixed top-0 inset-x-0 h-14 bg-white/90 dark:bg-black/90 backdrop-blur-md border-b border-gray-100 dark:border-neutral-800 z-20 flex items-center justify-between px-4 sm:px-6 gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <Link href="/admin" aria-label="LearnHub Admin" className="shrink-0">
            <BrandLogo subtitle="Studio" />
          </Link>

          <nav
            aria-label="Admin sections"
            className="hidden sm:flex items-center gap-1"
          >
            {ADMIN_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-xs font-medium text-gray-600 dark:text-neutral-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-900 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            href="/"
            className="text-xs font-medium text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-900"
          >
            View Site
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="text-xs font-medium text-gray-500 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      {/* Mobile Admin Sub-nav */}
      <nav
        aria-label="Admin mobile sections"
        className="sm:hidden pt-16 px-4 flex gap-2 overflow-x-auto"
      >
        {ADMIN_NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="text-xs font-medium px-3 py-1.5 rounded-full bg-white dark:bg-neutral-950 border border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-neutral-200 shrink-0"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <main className="sm:pt-20 pt-4 p-4 sm:p-6">{children}</main>
    </div>
  );
}
