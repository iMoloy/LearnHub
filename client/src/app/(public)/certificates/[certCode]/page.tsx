import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PrintCertificateButton } from "@/components/print-certificate-button";
import { api } from "@/lib/api";
import type { ApiResponse, Certificate } from "@/types";

interface Props {
  params: Promise<{ certCode: string }>;
}

async function getCertificate(certCode: string): Promise<Certificate | null> {
  try {
    const res = await api.get<ApiResponse<Certificate>>(
      `/api/certificates/${encodeURIComponent(certCode)}`,
      { revalidate: 60 }
    );
    return res.data;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { certCode } = await params;
  const cert = await getCertificate(certCode);
  if (!cert) return { title: "Certificate Not Found" };
  return {
    title: `${cert.title} (${cert.certCode})`,
    description: `Verified LearnHub credential issued by ${cert.issuer}.`,
  };
}

export default async function CertificateDetailPage({ params }: Props) {
  const { certCode } = await params;
  const cert = await getCertificate(certCode);

  if (!cert) notFound();

  return (
    <section className="max-w-3xl mx-auto py-4">
      <div className="flex items-center justify-between gap-4 mb-6 print:hidden">
        <Link
          href="/certificates"
          className="text-xs font-medium text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          ← Back to Certificates
        </Link>
        <PrintCertificateButton />
      </div>

      {/* Printable Certificate Card */}
      <article className="bg-white dark:bg-neutral-950 rounded-3xl border-2 border-gray-200 dark:border-neutral-800 p-8 sm:p-12 shadow-sm print:border-gray-900 print:shadow-none">
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-neutral-800 pb-6 mb-8">
          <div>
            <p className="text-xs uppercase tracking-widest text-indigo-600 dark:text-indigo-400 font-bold">
              {cert.issuer}
            </p>
            <p className="text-xs text-gray-400 dark:text-neutral-500 mt-0.5 font-mono">
              Credential ID: {cert.certCode}
            </p>
          </div>
          {cert.verified && (
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              ✓ Verified Credential
            </span>
          )}
        </div>

        <p className="text-xs uppercase tracking-wider text-gray-400 dark:text-neutral-500 mb-2">
          Certificate of Achievement
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white leading-tight mb-6">
          {cert.title}
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-6 border-y border-gray-100 dark:border-neutral-800 mb-6 text-xs">
          <div>
            <span className="block text-gray-400 dark:text-neutral-500 mb-1">Lead Instructor</span>
            <span className="font-semibold text-gray-900 dark:text-white">{cert.instructor}</span>
          </div>
          <div>
            <span className="block text-gray-400 dark:text-neutral-500 mb-1">Issue Date</span>
            <span className="font-semibold text-gray-900 dark:text-white">{cert.issueDate}</span>
          </div>
          <div>
            <span className="block text-gray-400 dark:text-neutral-500 mb-1">Final Grade</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">{cert.grade}</span>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-gray-500 dark:text-neutral-400 mb-2.5">
            Validated Skills &amp; Competencies
          </p>
          <div className="flex flex-wrap gap-2">
            {cert.skills.map((skill) => (
              <span
                key={skill}
                className="text-xs font-medium px-3 py-1 rounded-lg bg-gray-100 text-gray-700 dark:bg-neutral-900 dark:text-neutral-300"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </article>
    </section>
  );
}
