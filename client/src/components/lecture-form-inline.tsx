"use client";

import { useActionState, useId, useState } from "react";
import { LoadingSpinner } from "@/components/loading-spinner";
import type { ActionResult } from "@/types";
import { extractYouTubeId, toThumbnailUrl } from "@/lib/youtube";

interface LectureFormInlineProps {
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  submitLabel?: string;
  defaultPosition?: number;
  defaultValues?: {
    title?: string;
    description?: string;
    videoUrl?: string;
    position?: number;
  };
}

const initialState: ActionResult = { success: false };

export function LectureFormInline({
  action,
  submitLabel = "Save",
  defaultPosition = 0,
  defaultValues,
}: LectureFormInlineProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [videoUrl, setVideoUrl] = useState(defaultValues?.videoUrl ?? "");
  const uid = useId();
  const titleId = `${uid}-title`;
  const videoUrlId = `${uid}-videoUrl`;
  const descId = `${uid}-description`;

  const previewId = extractYouTubeId(videoUrl);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {!state.success && state.error && (
        <div
          role="alert"
          className="px-4 py-3 bg-red-50 dark:bg-rose-950/40 border border-red-100 dark:border-rose-800 rounded-lg text-sm text-red-600 dark:text-rose-300"
        >
          {state.error}
        </div>
      )}

      <div>
        <label
          htmlFor={titleId}
          className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1.5"
        >
          Title <span aria-hidden="true" className="text-red-400">*</span>
        </label>
        <input
          id={titleId}
          name="title"
          type="text"
          required
          defaultValue={defaultValues?.title}
          placeholder="e.g. Introduction to UX"
          className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white placeholder-gray-300 dark:placeholder-neutral-600 transition"
        />
      </div>

      <div>
        <label
          htmlFor={videoUrlId}
          className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1.5"
        >
          YouTube URL <span aria-hidden="true" className="text-red-400">*</span>
        </label>
        <input
          id={videoUrlId}
          name="videoUrl"
          type="url"
          required
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=…"
          className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white placeholder-gray-300 dark:placeholder-neutral-600 transition"
        />
        {previewId && (
          <div className="mt-2.5 flex items-center gap-3 p-2 rounded-lg bg-gray-50 dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={toThumbnailUrl(previewId)}
              alt="YouTube video preview"
              className="w-24 h-14 object-cover rounded"
            />
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              Valid YouTube video detected ({previewId})
            </span>
          </div>
        )}
      </div>

      <div>
        <label
          htmlFor={descId}
          className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1.5"
        >
          Description
        </label>
        <textarea
          id={descId}
          name="description"
          rows={3}
          defaultValue={defaultValues?.description}
          placeholder="What will students learn in this lecture?"
          className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white placeholder-gray-300 dark:placeholder-neutral-600 transition resize-none"
        />
      </div>

      <input
        type="hidden"
        name="position"
        value={defaultValues?.position ?? defaultPosition}
      />

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-lg hover:bg-gray-700 dark:hover:bg-neutral-200 disabled:opacity-60 transition-colors min-h-11"
      >
        {isPending && <LoadingSpinner size="xs" variant="inverted" decorative />}
        <span>{isPending ? "Saving…" : submitLabel}</span>
      </button>
    </form>
  );
}
