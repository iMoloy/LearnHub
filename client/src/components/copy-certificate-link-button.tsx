"use client";

import { useToast } from "@/components/toast-provider";

export function CopyCertificateLinkButton({ certCode }: { certCode: string }) {
  const { showToast } = useToast();

  async function handleCopy() {
    try {
      const url = `${window.location.origin}/certificates/${encodeURIComponent(
        certCode
      )}`;
      await navigator.clipboard.writeText(url);
      showToast("Verification URL copied to clipboard!", "success");
    } catch {
      showToast("Could not copy URL.", "error");
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="px-3.5 py-2 text-xs font-medium rounded-xl border border-gray-200 dark:border-neutral-700 text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-900 transition-colors"
    >
      Copy Verification Link
    </button>
  );
}
