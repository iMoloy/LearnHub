"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { createDiscussionAction, upvoteDiscussionAction } from "@/actions/portal";
import { LoadingSpinner } from "@/components/loading-spinner";
import type { ActionResult, Course, Discussion } from "@/types";

interface CommunityBoardProps {
  initialDiscussions: Discussion[];
  courses: Course[];
  isAuthenticated: boolean;
}

const initialState: ActionResult<Discussion> = { success: false };

const CATEGORIES = [
  "All",
  "Next.js & React",
  "PostgreSQL",
  "UX Design",
  "Figma",
  "Tailwind CSS",
  "General",
];

export function CommunityBoard({
  initialDiscussions,
  courses,
  isAuthenticated,
}: CommunityBoardProps) {
  const [discussions, setDiscussions] = useState<Discussion[]>(initialDiscussions);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const [upvoteError, setUpvoteError] = useState<string | null>(null);
  const [upvotingId, setUpvotingId] = useState<number | null>(null);

  const [state, formAction, isPending] = useActionState(
    async (prev: ActionResult<Discussion>, fd: FormData) => {
      const res = await createDiscussionAction(prev, fd);
      if (res.success && res.data) {
        setDiscussions((curr) => [res.data!, ...curr]);
        setComposerOpen(false);
      }
      return res;
    },
    initialState
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return discussions.filter((d) => {
      const catMatch =
        selectedCategory === "All" ||
        d.category.toLowerCase() === selectedCategory.toLowerCase();
      const textMatch =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.author.toLowerCase().includes(q) ||
        (d.courseTitle ?? "").toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [discussions, selectedCategory, search]);

  async function handleUpvote(id: number) {
    setUpvoteError(null);
    setUpvotingId(id);
    const res = await upvoteDiscussionAction(id);
    setUpvotingId(null);

    if (!res.success || !res.data) {
      setUpvoteError(res.error ?? "Failed to upvote.");
      return;
    }

    setDiscussions((curr) =>
      curr.map((item) => (item.id === id ? res.data! : item))
    );
  }

  return (
    <section className="max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
            Community Discussions
          </h1>
          <p className="text-sm text-gray-500 dark:text-neutral-400 mt-0.5">
            Ask technical questions, share project solutions, and learn with peers.
          </p>
        </div>

        {isAuthenticated ? (
          <button
            type="button"
            onClick={() => setComposerOpen((v) => !v)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-neutral-200 transition-colors min-h-11"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {composerOpen ? "Close Form" : "New Discussion"}
          </button>
        ) : (
          <Link
            href="/auth"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-neutral-200 transition-colors min-h-11"
          >
            Sign in to Post
          </Link>
        )}
      </div>

      {composerOpen && (
        <form
          action={formAction}
          className="bg-white dark:bg-black rounded-2xl border border-gray-100 dark:border-neutral-800 p-5 mb-6 space-y-4"
        >
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
            Start a New Discussion
          </h2>

          {!state.success && state.error && (
            <div
              role="alert"
              className="px-4 py-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-700 dark:text-rose-300"
            >
              {state.error}
            </div>
          )}

          <div>
            <label
              htmlFor="discussion-title"
              className="block text-xs font-semibold text-gray-700 dark:text-neutral-300 mb-1.5"
            >
              Question or Topic
            </label>
            <input
              id="discussion-title"
              name="title"
              type="text"
              required
              minLength={5}
              placeholder="e.g. How do I optimize Prisma queries for large course catalogs?"
              className="w-full px-4 py-2.5 text-sm border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="discussion-category"
                className="block text-xs font-semibold text-gray-700 dark:text-neutral-300 mb-1.5"
              >
                Category
              </label>
              <select
                id="discussion-category"
                name="category"
                defaultValue="Next.js & React"
                className="w-full px-4 py-2.5 text-sm border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white"
              >
                {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="discussion-course"
                className="block text-xs font-semibold text-gray-700 dark:text-neutral-300 mb-1.5"
              >
                Related Course (Optional)
              </label>
              <select
                id="discussion-course"
                name="courseId"
                defaultValue=""
                className="w-full px-4 py-2.5 text-sm border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white"
              >
                <option value="">General topic</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="px-4 py-2 text-xs font-medium text-gray-600 dark:text-neutral-300 border border-gray-200 dark:border-neutral-700 rounded-xl hover:bg-gray-50 dark:hover:bg-neutral-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center justify-center gap-2 px-5 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-neutral-200 disabled:opacity-60"
            >
              {isPending && <LoadingSpinner size="xs" variant="inverted" decorative />}
              <span>{isPending ? "Posting…" : "Publish Discussion"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Search and category filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900"
                  : "bg-white dark:bg-neutral-950 border border-gray-200 dark:border-neutral-800 text-gray-600 dark:text-neutral-300 hover:bg-gray-50 dark:hover:bg-neutral-900"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter discussions…"
          aria-label="Filter discussions"
          className="px-3.5 py-2 text-xs border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white md:w-64"
        />
      </div>

      {upvoteError && (
        <div
          role="alert"
          className="mb-4 px-4 py-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-700 dark:text-rose-300"
        >
          {upvoteError}{" "}
          {!isAuthenticated && (
            <Link href="/auth" className="underline font-semibold ml-1">
              Sign in
            </Link>
          )}
        </div>
      )}

      <div className="space-y-3.5">
        {filtered.length === 0 ? (
          <div className="bg-white dark:bg-black rounded-2xl border border-gray-100 dark:border-neutral-800 p-8 text-center text-sm text-gray-400 dark:text-neutral-500">
            No discussions match your current filter.
          </div>
        ) : (
          filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white dark:bg-black rounded-2xl border border-gray-100 dark:border-neutral-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-3.5 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {item.avatar}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 dark:bg-neutral-900 dark:text-neutral-300">
                      {item.category}
                    </span>
                    {item.badge && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                        {item.badge}
                      </span>
                    )}
                    <span className="text-xs text-gray-400 dark:text-neutral-500">
                      {item.time}
                    </span>
                  </div>

                  <h2 className="text-sm font-semibold text-gray-900 dark:text-white leading-snug">
                    {item.title}
                  </h2>

                  <p className="text-xs text-gray-500 dark:text-neutral-400 mt-1 flex items-center gap-1.5 truncate">
                    <span>
                      Started by{" "}
                      <strong className="font-medium text-gray-700 dark:text-neutral-300">
                        {item.author}
                      </strong>
                    </span>
                    {item.courseTitle && (
                      <>
                        <span>·</span>
                        <Link
                          href={item.courseLink || "/courses"}
                          className="hover:underline truncate text-gray-400 dark:text-neutral-500"
                        >
                          Course: {item.courseTitle}
                        </Link>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:flex-shrink-0 self-end sm:self-center border-t sm:border-t-0 border-gray-50 dark:border-neutral-900 pt-2 sm:pt-0">
                <button
                  type="button"
                  onClick={() => handleUpvote(item.id)}
                  disabled={upvotingId === item.id}
                  aria-label={`Upvote "${item.title}"`}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-gray-200 dark:border-neutral-700 hover:bg-gray-50 dark:hover:bg-neutral-900 text-gray-600 dark:text-neutral-300 disabled:opacity-50 transition-colors"
                >
                  {upvotingId === item.id ? (
                    <LoadingSpinner size="xs" variant="surface" decorative />
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M12 19V5M5 12l7-7 7 7" />
                    </svg>
                  )}
                  <span className="font-semibold text-gray-800 dark:text-white">
                    {item.upvotes}
                  </span>
                </button>

                <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-neutral-400">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  <span>{item.replies} replies</span>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
