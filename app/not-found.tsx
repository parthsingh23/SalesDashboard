import Link from "next/link";
import Brand from "@/components/Brand";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-50 via-slate-50 to-violet-50 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-white/80 bg-white/90 p-8 text-center shadow-xl shadow-indigo-100/70 backdrop-blur-xl">
        <div className="mb-6 flex justify-center">
          <Brand href="/" />
        </div>

        <p className="text-5xl font-bold tracking-tight text-indigo-600 tabular-nums">
          404
        </p>

        <h1 className="mt-3 text-xl font-bold tracking-tight text-slate-900">
          Page not found
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700"
          >
            Back to dashboard
          </Link>

          <Link
            href="/products"
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            View products
          </Link>
        </div>
      </div>
    </main>
  );
}
