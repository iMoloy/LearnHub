"use client";

import Link from "next/link";
import { logoutAction } from "@/actions/auth";
import { ThemeToggle } from "@/components/theme-toggle";

export interface TopbarUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface TopbarProps {
  user: TopbarUser | null;
  sidebarCollapsed: boolean;
  onOpenCommand: () => void;
}

export function Topbar({ user, sidebarCollapsed, onOpenCommand }: TopbarProps) {
  const initial = user?.name ? user.name.charAt(0).toUpperCase() : "";

  return (
    <header
      className={`fixed top-0 right-0 left-0 h-14 bg-white/90 dark:bg-black/90 backdrop-blur-md border-b border-gray-100 dark:border-neutral-800 z-20 flex items-center justify-between pl-16 md:pl-6 pr-4 sm:pr-6 gap-3 transition-all duration-200 ${
        sidebarCollapsed ? "md:left-[72px]" : "md:left-[220px]"
      }`}
    >
      {/* Quick Search / Command Palette Trigger */}
      <button
        type="button"
        onClick={onOpenCommand}
        className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-neutral-800 bg-gray-50/80 dark:bg-neutral-950 text-xs text-gray-500 dark:text-neutral-400 hover:border-indigo-300 dark:hover:border-neutral-700 hover:text-gray-800 dark:hover:text-neutral-200 transition-colors max-w-xs w-full sm:w-64"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <span className="flex-1 text-left truncate">Quick search courses…</span>
        <kbd className="hidden sm:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-700 text-gray-400">
          ⌘K
        </kbd>
      </button>

      <div className="flex items-center gap-2.5">
        {user?.role === "ADMIN" && (
          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"
          >
            Admin Studio
          </Link>
        )}

        {user ? (
          <Link
            href="/profile"
            className="flex items-center gap-2 px-2 py-1 rounded-full hover:bg-gray-50 dark:hover:bg-neutral-900 transition-colors"
            title="View My Profile"
          >
            <div className="w-8 h-8 rounded-full bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center text-xs font-semibold flex-shrink-0">
              {initial}
            </div>
            <span className="hidden sm:block text-sm font-medium text-gray-700 dark:text-neutral-200 max-w-[130px] truncate">
              {user.name}
            </span>
          </Link>
        ) : (
          <Link
            href="/auth"
            className="text-xs font-semibold px-4 py-2 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 transition-colors whitespace-nowrap"
          >
            Sign In
          </Link>
        )}

        <ThemeToggle />

        {user && (
          <form action={logoutAction}>
            <button
              type="submit"
              aria-label="Sign out"
              title="Sign out"
              className="min-h-10 min-w-10 flex items-center justify-center rounded-full text-gray-500 hover:text-rose-600 hover:bg-rose-50 dark:text-neutral-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/30 transition-colors"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </form>
        )}
      </div>
    </header>
  );
}
