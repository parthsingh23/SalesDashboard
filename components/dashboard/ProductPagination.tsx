"use client";

import { useRouter, useSearchParams } from "next/navigation";

import Icon from "@/components/icons";

interface ProductPaginationProps {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export default function ProductPagination({
  page,
  pageSize,
  total,
  totalPages,
}: ProductPaginationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  function updatePagination(newPage: number, newPageSize: number) {
    const params = new URLSearchParams(searchParams.toString());

    params.set("page", String(newPage));
    params.set("pageSize", String(newPageSize));

    router.push(`/products?${params.toString()}`);
  }

  return (
    <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 text-sm text-slate-600 shadow-sm shadow-slate-200/40 sm:flex-row sm:items-center sm:justify-between">
      <p>
        Showing{" "}
        <span className="font-semibold text-slate-900">{start}</span>
        &ndash;
        <span className="font-semibold text-slate-900">{end}</span> of{" "}
        <span className="font-semibold text-slate-900">
          {total.toLocaleString("en-IN")}
        </span>{" "}
        products
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor="pageSize"
          className="text-xs font-medium text-slate-500"
        >
          Rows
        </label>

        <select
          id="pageSize"
          value={pageSize}
          onChange={(event) => updatePagination(1, Number(event.target.value))}
          className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
        >
          <option value={25}>25</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
          <option value={250}>250</option>
          <option value={500}>500</option>
        </select>

        <button
          type="button"
          disabled={page === 1}
          onClick={() => updatePagination(page - 1, pageSize)}
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Icon name="chevron-left" className="h-3.5 w-3.5" />
          Previous
        </button>

        <span className="min-w-[92px] text-center text-xs font-semibold text-slate-500">
          Page {page} / {totalPages || 1}
        </span>

        <button
          type="button"
          disabled={page === totalPages || totalPages === 0}
          onClick={() => updatePagination(page + 1, pageSize)}
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
          <Icon name="chevron-right" className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
