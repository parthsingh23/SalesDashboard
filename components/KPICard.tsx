import type { ReactNode } from "react";

type Accent = "indigo" | "violet" | "emerald" | "amber";

const accents: Record<
  Accent,
  { chip: string; line: string; glow: string }
> = {
  indigo: {
    chip: "bg-indigo-50 text-indigo-600 ring-indigo-100",
    line: "from-indigo-500 to-violet-500",
    glow: "bg-indigo-500/10",
  },
  violet: {
    chip: "bg-violet-50 text-violet-600 ring-violet-100",
    line: "from-violet-500 to-fuchsia-500",
    glow: "bg-violet-500/10",
  },
  emerald: {
    chip: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    line: "from-emerald-500 to-teal-500",
    glow: "bg-emerald-500/10",
  },
  amber: {
    chip: "bg-amber-50 text-amber-600 ring-amber-100",
    line: "from-amber-500 to-orange-500",
    glow: "bg-amber-500/10",
  },
};

interface KPICardProps {
  title: string;
  value: string | number;
  accent?: Accent;
  icon?: ReactNode;
  hint?: string;
}

export default function KPICard({
  title,
  value,
  accent = "indigo",
  icon,
  hint = "Selected reporting period",
}: KPICardProps) {
  const palette = accents[accent];

  return (
    <article className="group relative min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/40 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/60 sm:p-6">
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${palette.line} opacity-0 transition-opacity duration-200 group-hover:opacity-100`}
      />

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full ${palette.glow} blur-2xl`}
      />

      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        {icon && (
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${palette.chip}`}
          >
            {icon}
          </span>
        )}
      </div>

      <h2
        title={String(value)}
        className="mt-3 break-words text-2xl font-bold leading-tight tracking-tight text-slate-900 tabular-nums [overflow-wrap:anywhere] sm:text-3xl"
      >
        {value}
      </h2>

      <div className="mt-4 h-px w-full bg-slate-100" />
      <p className="mt-3 text-xs font-medium text-slate-400">{hint}</p>
    </article>
  );
}
