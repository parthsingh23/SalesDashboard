import Link from "next/link";

interface BrandProps {
  href?: string | null;
  compact?: boolean;
}

export default function Brand({ href = "/", compact = false }: BrandProps) {
  const content = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-lg font-bold text-white shadow-lg shadow-indigo-500/25">
        S
      </span>

      <span className="flex flex-col leading-tight">
        <span className="text-base font-semibold tracking-tight text-slate-900">
          Sales{" "}
          <span className="text-indigo-600">Intelligence</span>
        </span>

        {!compact && (
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Analytics workspace
          </span>
        )}
      </span>
    </>
  );

  if (!href) {
    return <div className="flex items-center gap-3">{content}</div>;
  }
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-xl transition-opacity hover:opacity-80"
      aria-label="Sales Intelligence home"
    >
      {content}
    </Link>
  );
}
