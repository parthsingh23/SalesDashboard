"use client";

import Link from "next/link";
import Brand from "@/components/Brand";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-50 via-slate-50 to-violet-50 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-white/80 bg-white/90 p-8 text-center shadow-xl shadow-indigo-100/70 backdrop-blur-xl">
        <div className="mb-6 flex justify-center">
          <Brand href="/" />
        </div>

        <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-red-600 ring-1 ring-red-100">
          Something went wrong
        </span>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
          Unable to load this page
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          {error.message || "Please try again or return to the dashboard."}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700"
          >
            Try again
          </button>

          <Link
            href="/"
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Go to dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
