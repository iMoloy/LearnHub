import Link from "next/link";
import type { Metadata } from "next";
import { CertificateLookup } from "@/components/certificate-lookup";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";
import type { ApiResponse, Certificate } from "@/types";

export const metadata: Metadata = {
  title: "Certificates — LearnHub",
  description:
    "View and verify your earned certificates and credentials on LearnHub.",
};

async function getCertificatesData(token: string): Promise<Certificate[]> {
  try {
    const res = await api.get<ApiResponse<Certificate[]>>("/api/certificates", {
      token,
      revalidate: 0,
    });
    return res.data;
  } catch {
    return [];
  }
}

export default async function CertificatesPage() {
  const token = await getToken();
  const certificates = token ? await getCertificatesData(token) : [];

  return (
    <section className="max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            My Certificates
          </h1>
          <p className="text-sm text-gray-500 dark:text-neutral-400 mt-0.5">
            Verified credentials issued automatically upon completing courses or passing quizzes.
          </p>
        </div>
        {token && (
          <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 self-start">
            {certificates.length} Earned Credential
            {certificates.length === 1 ? "" : "s"}
          </span>
        )}
      </div>

      <CertificateLookup />

      {!token ? (
        <div className="bg-white dark:bg-neutral-950 rounded-3xl border border-gray-100 dark:border-neutral-800 p-8 text-center space-y-3">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Sign in to view your earned certificates
          </h2>
          <p className="text-xs text-gray-500 dark:text-neutral-400">
            Certificates you earn are bound to your account name and verifiable by anyone with the credential code.
          </p>
          <Link
            href="/auth"
            className="inline-flex items-center justify-center mt-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
          >
            Sign In
          </Link>
        </div>
      ) : certificates.length === 0 ? (
        <div className="bg-white dark:bg-neutral-950 rounded-3xl border border-gray-100 dark:border-neutral-800 p-10 text-center space-y-3">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            No certificates earned yet
          </h2>
          <p className="text-xs text-gray-500 dark:text-neutral-400">
            Complete all lectures in an enrolled course or pass a course skill quiz to unlock your first verified credential.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/courses"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              Browse Courses
            </Link>
            <Link
              href="/quiz"
              className="px-4 py-2 rounded-xl border border-gray-200 dark:border-neutral-700 text-xs font-medium text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-900"
            >
              Take a Quiz
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {certificates.map((cert) => (
            <article
              key={cert.id}
              className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-5 flex flex-col hover:border-indigo-200 dark:hover:border-neutral-700 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="8" r="6" />
                    <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
                  </svg>
                </div>
                <span className="text-[11px] font-mono text-gray-400 dark:text-neutral-500">
                  {cert.certCode}
                </span>
              </div>

              <h2 className="text-sm font-semibold text-gray-900 dark:text-white leading-snug line-clamp-2 mb-1">
                {cert.title}
              </h2>
              <p className="text-xs text-gray-500 dark:text-neutral-400 mb-3">
                Awarded to{" "}
                <strong className="text-gray-700 dark:text-neutral-200">
                  {cert.recipientName}
                </strong>
              </p>

              <div className="space-y-1.5 text-xs text-gray-600 dark:text-neutral-300 border-t border-gray-50 dark:border-neutral-900 pt-3 mb-3">
                <div className="flex justify-between">
                  <span className="text-gray-400 dark:text-neutral-500">Issued</span>
                  <span>{cert.issueDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400 dark:text-neutral-500">Grade</span>
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">
                    {cert.grade}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1 mb-4">
                {cert.skills.map((skill) => (
                  <span
                    key={skill}
                    className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 dark:bg-neutral-900 dark:text-neutral-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <div className="mt-auto pt-2">
                <Link
                  href={`/certificates/${encodeURIComponent(cert.certCode)}`}
                  className="w-full text-center text-xs font-medium py-2.5 px-3 rounded-xl bg-gray-100 dark:bg-neutral-900 text-gray-700 dark:text-neutral-200 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-500 transition-colors flex items-center justify-center gap-1.5"
                >
                  View &amp; Print PDF
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
