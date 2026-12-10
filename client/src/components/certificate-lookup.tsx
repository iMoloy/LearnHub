"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CertificateLookup() {
  const router = useRouter();
  const [code, setCode] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = code.trim();
    if (!clean) return;
    router.push(`/certificates/${encodeURIComponent(clean)}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div>
        <p className="text-xs font-semibold text-gray-900 dark:text-white">
          Verify a Credential ID
        </p>
        <p className="text-[11px] text-gray-500 dark:text-neutral-400">
          Enter any LearnHub certificate code (e.g. CERT-UX-2024-01) to verify authenticity.
        </p>
      </div>
      <div className="flex gap-2 sm:w-80">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter certificate code…"
          aria-label="Certificate code"
          className="flex-1 px-3 py-2 text-xs font-mono border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          className="px-4 py-2 text-xs font-semibold rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-700 dark:hover:bg-neutral-200 transition-colors"
        >
          Verify
        </button>
      </div>
    </form>
  );
}
