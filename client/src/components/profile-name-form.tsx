"use client";

import { useActionState } from "react";
import { updateProfileAction } from "@/actions/auth";
import { LoadingSpinner } from "@/components/loading-spinner";
import type { ActionResult } from "@/types";

const initialState: ActionResult<{ name: string }> = { success: false };

export function ProfileNameForm({ currentName }: { currentName: string }) {
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    initialState
  );

  return (
    <form action={formAction} className="mt-4 pt-4 border-t border-gray-100 dark:border-neutral-800">
      <label
        htmlFor="profile-name"
        className="block text-xs font-semibold text-gray-700 dark:text-neutral-300 mb-1.5"
      >
        Update Display Name
      </label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          id="profile-name"
          name="name"
          type="text"
          required
          minLength={2}
          defaultValue={state.data?.name ?? currentName}
          className="flex-1 px-3.5 py-2 text-sm border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white min-h-10"
        />
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-neutral-200 disabled:opacity-60 transition-colors min-h-10"
        >
          {isPending && <LoadingSpinner size="xs" variant="inverted" decorative />}
          <span>{isPending ? "Saving…" : "Save Name"}</span>
        </button>
      </div>
      {state.error && (
        <p role="alert" className="text-xs text-rose-600 dark:text-rose-400 mt-1.5">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-xs text-emerald-600 dark:text-emerald-400 mt-1.5">
          Profile name updated!
        </p>
      )}
    </form>
  );
}
