import type { ReactNode } from "react";

import Brand from "@/components/Brand";
import Icon from "@/components/icons";

interface AuthShellProps {
  variant: "login" | "register";
  children: ReactNode;
}

const copy = {
  login: {
    eyebrow: "Sales intelligence",
    title: "Turn your sales data into better decisions.",
    description:
      "Sign in to review revenue trends, track product performance, and keep your business moving with confidence.",
    points: [
      {
        title: "Sales overview",
        text: "Revenue, sales records, and trends at a glance.",
      },
      {
        title: "Product insights",
        text: "Know what sells and what to reorder.",
      },
    ],
  },
  register: {
    eyebrow: "New workspace",
    title: "Make every sales decision count.",
    description:
      "Create your account to explore revenue trends, product performance, and business insights in one place.",
    points: [
      {
        title: "Explore performance",
        text: "See how your business is performing over time.",
      },
      {
        title: "Discover insights",
        text: "Find the products and categories that drive growth.",
      },
    ],
  },
} as const;

export default function AuthShell({ variant, children }: AuthShellProps) {
  const content = copy[variant];

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-50 via-slate-50 to-violet-50 px-4 py-10 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-indigo-300/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-violet-300/30 blur-3xl"
      />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-2xl shadow-indigo-100/70 backdrop-blur-xl md:grid-cols-[1.05fr_1fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden border-r border-slate-100 bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-10 md:flex lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 top-8 h-56 w-56 rounded-full border border-indigo-100"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 top-20 h-40 w-40 rounded-full border border-violet-100"
          />

          <Brand href={null} />

          <div className="relative py-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-700">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
              {content.eyebrow}
            </span>

            <h1 className="mt-5 max-w-sm text-3xl font-bold leading-tight tracking-tight text-slate-900 lg:text-4xl">
              {content.title}
            </h1>

            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-600">
              {content.description}
            </p>

            <div className="mt-8 space-y-3">
              {content.points.map((point) => (
                <div
                  key={point.title}
                  className="flex items-start gap-3 rounded-2xl border border-white/80 bg-white/70 p-4 shadow-sm shadow-indigo-100/50 backdrop-blur"
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600/10 text-indigo-600 ring-1 ring-indigo-100">
                    <Icon name="check" className="h-4 w-4" />
                  </span>

                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {point.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-slate-500">
                      {point.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="relative text-xs text-slate-400">
            Sales Intelligence &middot; Analytics workspace
          </p>
        </section>

        <section className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
          <div className="mb-8 md:hidden">
            <Brand href={null} />
          </div>

          {children}
        </section>
      </div>
    </main>
  );
}
