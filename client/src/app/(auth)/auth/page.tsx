"use client";

import Link from "next/link";
import { useState, useActionState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { LoadingSpinner } from "@/components/loading-spinner";
import { loginAction, registerAction } from "@/actions/auth";
import type { ActionResult } from "@/types";

const initialState: ActionResult = { success: false };

function TabInitializer({
  setTab,
}: {
  setTab: (t: "login" | "register" | "admin") => void;
}) {
  const searchParams = useSearchParams();
  useEffect(() => {
    const t = searchParams.get("tab");
    if (t === "admin" || t === "register" || t === "login") {
      setTab(t);
    }
  }, [searchParams, setTab]);
  return null;
}

export default function AuthPage() {
  const [tab, setTab] = useState<"login" | "register" | "admin">("login");
  const [studentLoginState, studentLoginFormAction, isStudentLoginPending] =
    useActionState(loginAction, initialState);
  const [adminLoginState, adminLoginFormAction, isAdminLoginPending] =
    useActionState(loginAction, initialState);
  const [registerState, registerFormAction, isRegisterPending] = useActionState(
    registerAction,
    initialState
  );

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-black flex flex-col justify-between p-4 sm:p-6 transition-colors">
      <header className="w-full max-w-lg mx-auto flex items-center justify-between py-2 sm:py-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
          aria-label="LearnHub Home"
        >
          <BrandLogo />
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-gray-600 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white px-3.5 py-2 rounded-xl border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:bg-gray-50 dark:hover:bg-neutral-800 transition-colors min-h-10"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            aria-hidden="true"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back to Home
        </Link>
      </header>

      <div className="w-full max-w-lg mx-auto bg-white dark:bg-neutral-950 rounded-3xl border border-gray-100 dark:border-neutral-800 shadow-sm p-6 sm:p-8 my-auto">
        <Suspense fallback={null}>
          <TabInitializer setTab={setTab} />
        </Suspense>

        {/* 3-Way Tab Switcher */}
        <div className="flex rounded-2xl bg-gray-100 dark:bg-neutral-900 p-1 mb-6">
          <button
            type="button"
            onClick={() => setTab("login")}
            className={`flex-1 py-2.5 text-xs font-semibold rounded-xl transition-all min-h-10 ${
              tab === "login"
                ? "bg-white dark:bg-black text-gray-900 dark:text-white shadow-xs"
                : "text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            Student Login
          </button>
          <button
            type="button"
            onClick={() => setTab("register")}
            className={`flex-1 py-2.5 text-xs font-semibold rounded-xl transition-all min-h-10 ${
              tab === "register"
                ? "bg-white dark:bg-black text-gray-900 dark:text-white shadow-xs"
                : "text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            Create Account
          </button>
          <button
            type="button"
            onClick={() => setTab("admin")}
            className={`flex-1 py-2.5 text-xs font-semibold rounded-xl transition-all min-h-10 ${
              tab === "admin"
                ? "bg-white dark:bg-black text-gray-900 dark:text-white shadow-xs"
                : "text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            Admin Login
          </button>
        </div>

        <div className="text-center mb-6">
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">
            {tab === "login" && "Welcome back to LearnHub"}
            {tab === "register" && "Create your student account"}
            {tab === "admin" && "Administrator Portal"}
          </h1>
          <p className="text-xs text-gray-400 dark:text-neutral-500 mt-1">
            {tab === "login" && "Sign in with your email and password"}
            {tab === "register" && "Register with your name, email, and password"}
            {tab === "admin" &&
              "Enter your admin credentials to manage courses & studio"}
          </p>
        </div>

        {/* 1. STUDENT LOGIN FORM */}
        {tab === "login" && (
          <form action={studentLoginFormAction} className="space-y-4" noValidate>
            {!studentLoginState.success && studentLoginState.error && (
              <div
                role="alert"
                className="px-4 py-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-700 dark:text-rose-300"
              >
                {studentLoginState.error}
              </div>
            )}

            <div>
              <label
                htmlFor="student-login-email"
                className="block text-xs font-semibold text-gray-700 dark:text-neutral-300 mb-1.5"
              >
                Email address
              </label>
              <input
                id="student-login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="name@example.com"
                className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-300 dark:placeholder-neutral-600 transition"
              />
            </div>

            <div>
              <label
                htmlFor="student-login-password"
                className="block text-xs font-semibold text-gray-700 dark:text-neutral-300 mb-1.5"
              >
                Password
              </label>
              <input
                id="student-login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
                className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-300 dark:placeholder-neutral-600 transition"
              />
            </div>

            <button
              type="submit"
              disabled={isStudentLoginPending}
              className="inline-flex items-center justify-center gap-2 w-full py-3 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-sm font-semibold rounded-xl disabled:opacity-60 transition-colors min-h-12 shadow-xs cursor-pointer"
            >
              {isStudentLoginPending && (
                <LoadingSpinner size="xs" variant="inverted" decorative />
              )}
              <span>{isStudentLoginPending ? "Signing in…" : "Sign In"}</span>
            </button>
          </form>
        )}

        {/* 2. REGISTRATION FORM */}
        {tab === "register" && (
          <form action={registerFormAction} className="space-y-4" noValidate>
            {!registerState.success && registerState.error && (
              <div
                role="alert"
                className="px-4 py-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-700 dark:text-rose-300"
              >
                {registerState.error}
              </div>
            )}

            <div>
              <label
                htmlFor="register-name"
                className="block text-xs font-semibold text-gray-700 dark:text-neutral-300 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="register-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                placeholder="Your Name"
                className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-300 dark:placeholder-neutral-600 transition"
              />
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-xs font-semibold text-gray-700 dark:text-neutral-300 mb-1.5"
              >
                Email address
              </label>
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="name@example.com"
                className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-300 dark:placeholder-neutral-600 transition"
              />
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-xs font-semibold text-gray-700 dark:text-neutral-300 mb-1.5"
              >
                Create Password
              </label>
              <input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                placeholder="At least 6 characters"
                className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-300 dark:placeholder-neutral-600 transition"
              />
            </div>

            <button
              type="submit"
              disabled={isRegisterPending}
              className="inline-flex items-center justify-center gap-2 w-full py-3 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-sm font-semibold rounded-xl disabled:opacity-60 transition-colors min-h-12 shadow-xs cursor-pointer"
            >
              {isRegisterPending && (
                <LoadingSpinner size="xs" variant="inverted" decorative />
              )}
              <span>
                {isRegisterPending
                  ? "Creating Account…"
                  : "Create Student Account"}
              </span>
            </button>
          </form>
        )}

        {/* 3. ADMIN LOGIN FORM */}
        {tab === "admin" && (
          <form action={adminLoginFormAction} className="space-y-4" noValidate>
            <input type="hidden" name="intent" value="admin" />
            {!adminLoginState.success && adminLoginState.error && (
              <div
                role="alert"
                className="px-4 py-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-700 dark:text-rose-300"
              >
                {adminLoginState.error}
              </div>
            )}

            <div>
              <label
                htmlFor="admin-login-email"
                className="block text-xs font-semibold text-gray-700 dark:text-neutral-300 mb-1.5"
              >
                Admin Email address
              </label>
              <input
                id="admin-login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="admin@learnhub.com"
                className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-300 dark:placeholder-neutral-600 transition"
              />
            </div>

            <div>
              <label
                htmlFor="admin-login-password"
                className="block text-xs font-semibold text-gray-700 dark:text-neutral-300 mb-1.5"
              >
                Admin Password
              </label>
              <input
                id="admin-login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
                className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-300 dark:placeholder-neutral-600 transition"
              />
            </div>

            <button
              type="submit"
              disabled={isAdminLoginPending}
              className="inline-flex items-center justify-center gap-2 w-full py-3 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-sm font-semibold rounded-xl disabled:opacity-60 transition-colors min-h-12 shadow-xs cursor-pointer"
            >
              {isAdminLoginPending && (
                <LoadingSpinner size="xs" variant="inverted" decorative />
              )}
              <span>
                {isAdminLoginPending
                  ? "Authenticating Admin…"
                  : "Sign In as Admin"}
              </span>
            </button>
          </form>
        )}
      </div>

      <footer className="text-center text-[11px] text-gray-400 dark:text-neutral-600 py-2 sm:py-4">
        &copy; {new Date().getFullYear()} LearnHub LMS. All rights reserved.
      </footer>
    </div>
  );
}
