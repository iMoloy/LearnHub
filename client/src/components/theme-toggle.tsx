"use client";

import { useEffect, useSyncExternalStore } from "react";

function subscribeTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("learnhub-theme", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("learnhub-theme", callback);
  };
}

function getThemeSnapshot() {
  return localStorage.getItem("learnhub_theme") === "dark";
}

function getThemeServerSnapshot() {
  return false;
}

export function useTheme() {
  const dark = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  function toggleTheme() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("learnhub_theme", next ? "dark" : "light");
    window.dispatchEvent(new Event("learnhub-theme"));
  }

  return { dark, toggleTheme };
}

export function ThemeToggle() {
  const { dark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Switch to Day mode" : "Switch to AMOLED Night mode"}
      onClick={toggleTheme}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-indigo-500 ${
        dark ? "bg-indigo-600" : "bg-gray-200"
      }`}
    >
      <span
        className={`inline-flex items-center justify-center h-4 w-4 rounded-full bg-white shadow-sm transition-transform text-[9px] ${
          dark ? "translate-x-6 text-indigo-700" : "translate-x-1 text-amber-500"
        }`}
      >
        {dark ? "☾" : "☀"}
      </span>
    </button>
  );
}
