"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/components/theme-toggle";

export interface CommandCourseItem {
  id: number;
  title: string;
  category: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  courses: CommandCourseItem[];
  isAdmin?: boolean;
}

const STATIC_ACTIONS = [
  { label: "Home Learning Hub", href: "/", group: "Navigate" },
  { label: "Browse All Courses", href: "/courses", group: "Navigate" },
  { label: "My Learning Progress", href: "/progress", group: "Navigate" },
  { label: "My Certificates", href: "/certificates", group: "Navigate" },
  { label: "Community Discussions", href: "/community", group: "Navigate" },
  { label: "Skill Quizzes", href: "/quiz", group: "Navigate" },
  { label: "My Profile & Security", href: "/profile", group: "Navigate" },
];

export function CommandPalette({
  open,
  onClose,
  courses,
  isAdmin = false,
}: CommandPaletteProps) {
  const router = useRouter();
  const { dark, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === "Escape" && open) {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const trimmed = query.trim().toLowerCase();

  const navMatches = useMemo(() => {
    const base = isAdmin
      ? [...STATIC_ACTIONS, { label: "Admin Studio", href: "/admin", group: "Admin" }]
      : STATIC_ACTIONS;
    if (!trimmed) return base;
    return base.filter((a) => a.label.toLowerCase().includes(trimmed));
  }, [trimmed, isAdmin]);

  const courseMatches = useMemo(() => {
    if (!trimmed) return courses.slice(0, 5);
    return courses
      .filter(
        (c) =>
          c.title.toLowerCase().includes(trimmed) ||
          c.category.toLowerCase().includes(trimmed)
      )
      .slice(0, 6);
  }, [courses, trimmed]);

  if (!open) return null;

  function go(href: string) {
    setQuery("");
    onClose();
    router.push(href);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick command search"
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white dark:bg-neutral-950 border border-gray-200 dark:border-neutral-800 shadow-2xl overflow-hidden">
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-gray-100 dark:border-neutral-800">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-gray-400"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses, pages, or commands…"
            className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none"
          />
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-gray-200 dark:border-neutral-700 text-gray-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-3">
          {courseMatches.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-neutral-500">
                Courses
              </p>
              {courseMatches.map((course) => (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => go(`/courses/${course.id}`)}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs hover:bg-indigo-50 dark:hover:bg-neutral-900 text-gray-800 dark:text-neutral-200 transition-colors"
                >
                  <span className="truncate font-medium">{course.title}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 dark:bg-neutral-800 text-gray-500 dark:text-neutral-400 shrink-0">
                    {course.category}
                  </span>
                </button>
              ))}
            </div>
          )}

          {navMatches.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-neutral-500">
                Quick Navigation
              </p>
              {navMatches.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => go(item.href)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs hover:bg-indigo-50 dark:hover:bg-neutral-900 text-gray-700 dark:text-neutral-200 transition-colors"
                >
                  <span>{item.label}</span>
                  <span className="text-[10px] font-mono text-gray-400">
                    {item.href}
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="pt-1 border-t border-gray-100 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => {
                toggleTheme();
                onClose();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs hover:bg-indigo-50 dark:hover:bg-neutral-900 text-gray-700 dark:text-neutral-200 transition-colors"
            >
              <span>Switch to {dark ? "Day Mode" : "AMOLED Night Mode"}</span>
              <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">
                Theme
              </span>
            </button>

            {trimmed && (
              <button
                type="button"
                onClick={() => go(`/courses?search=${encodeURIComponent(query.trim())}`)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs hover:bg-indigo-50 dark:hover:bg-neutral-900 text-indigo-600 dark:text-indigo-400 font-medium transition-colors"
              >
                <span>Search catalog for &ldquo;{query.trim()}&rdquo;</span>
                <span>↵</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
