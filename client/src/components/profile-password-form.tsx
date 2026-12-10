"use client";

import { useActionState, useRef } from "react";
import { changePasswordAction } from "@/actions/auth";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useToast } from "@/components/toast-provider";
import type { ActionResult } from "@/types";

const initialState: ActionResult = { success: false };

export function ProfilePasswordForm() {
  const { showToast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const [state, formAction, isPending] = useActionState(
    async (prev: ActionResult, fd: FormData) => {
      const res = await changePasswordAction(prev, fd);
      if (res.success) {
        formRef.current?.reset();
        showToast("Password updated successfully!", "success");
      }
      return res;
    },
    initialState
  );

  return (
    <form
      ref={formRef}
      action={formAction}
      className="bg-white dark:bg-neutral-950 rounded-3xl border border-gray-100 dark:border-neutral-800 p-6 shadow-xs space-y-4"
    >
      <div>
        <h3 className="text-sm font-bold text-gray-900 dark:text-white">
          Security &amp; Password
        </h3>
        <p className="text-xs text-gray-500 dark:text-neutral-400 mt-0.5">
          Update your account password to keep your LearnHub profile secure.
        </p>
      </div>

      {!state.success && state.error && (
        <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-xs text-emerald-600 dark:text-emerald-400">
          Password updated!
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="current-password"
            className="block text-xs font-semibold text-gray-700 dark:text-neutral-300 mb-1.5"
          >
            Current Password
          </label>
          <input
            id="current-password"
            name="currentPassword"
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            className="w-full px-3.5 py-2 text-sm border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-10"
          />
        </div>
        <div>
          <label
            htmlFor="new-password"
            className="block text-xs font-semibold text-gray-700 dark:text-neutral-300 mb-1.5"
          >
            New Password
          </label>
          <input
            id="new-password"
            name="newPassword"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            placeholder="At least 6 characters"
            className="w-full px-3.5 py-2 text-sm border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-10"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-neutral-200 disabled:opacity-60 transition-colors min-h-10"
        >
          {isPending && <LoadingSpinner size="xs" variant="inverted" decorative />}
          <span>{isPending ? "Updating…" : "Update Password"}</span>
        </button>
      </div>
    </form>
  );
}
