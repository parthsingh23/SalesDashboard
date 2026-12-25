"use client";

import { useRef, useState } from "react";

import ChartCard from "@/components/ChartCard";
import DataTable from "@/components/DataTable";
import Icon from "@/components/icons";
import type { TopProduct } from "@/types/analytics";

interface TopProductsTableProps {
  initialProducts: TopProduct[];
  startDate?: string;
  endDate?: string;
}

type SortKey = "units_sold";
type SortDirection = "asc" | "desc";

export default function TopProductsTable({
  initialProducts,
  startDate,
  endDate,
}: TopProductsTableProps) {
  const [limit, setLimit] = useState(10);
  const [products, setProducts] = useState<TopProduct[]>(initialProducts);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [sortKey, setSortKey] = useState<SortKey>("units_sold");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const abortRef = useRef<AbortController | null>(null);

  async function handleLimitChange(nextLimit: number) {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLimit(nextLimit);

    if (nextLimit === 10) {
      setProducts(initialProducts);
      setError(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      params.set("limit", String(nextLimit));

      if (startDate) {
        params.set("start_date", startDate);
      }

      if (endDate) {
        params.set("end_date", endDate);
      }

      const response = await fetch(`/api/analytics/top?${params.toString()}`, {
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error("Failed to load top products");
      }

      const data: TopProduct[] = await response.json();
      setProducts(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setError("Failed to load top products.");
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDirection("desc");
    }
  }

  const sortedProducts = [...products].sort((a, b) => {
    const comparison = a.units_sold - b.units_sold;
    return sortDirection === "asc" ? comparison : -comparison;
  });

  const maxUnits = sortedProducts.reduce(
    (max, item) => (item.units_sold > max ? item.units_sold : max),
    0,
  );

  function sortIndicator(key: SortKey) {
    if (sortKey !== key) {
      return "↕";
    }
    return sortDirection === "asc" ? "↑" : "↓";
  }

  return (
    <ChartCard
      title="Top Products"
      description="Best-selling SKUs ranked by units sold in the selected period."
      action={
        <div className="flex items-center gap-2">
          <label
            htmlFor="product-limit"
            className="text-sm font-medium text-slate-600"
          >
            Show
          </label>

          <select
            id="product-limit"
            value={limit}
            onChange={(event) => handleLimitChange(Number(event.target.value))}
            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={30}>30</option>
          </select>

          <span className="text-sm text-slate-500">SKUs</span>
        </div>
      }
    >
      <div className="-mx-4 -mb-4 overflow-hidden border-t border-slate-100 sm:-mx-6 sm:-mb-6">
        {loading && (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
            Loading products...
          </div>
        )}

        {error && !loading && (
          <div className="py-12 text-center text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        {!loading && !error && sortedProducts.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Icon name="package" className="h-5 w-5" />
            </span>
            <p className="text-sm font-semibold text-slate-700">
              No product sales yet
            </p>
            <p className="text-xs text-slate-500">
              Try a different reporting period.
            </p>
          </div>
        )}

        {!loading && !error && sortedProducts.length > 0 && (
          <DataTable
            headers={[
              "Rank",
              "SKU / Product",
              "Relative Volume",
              <div key="units-sold" className="text-right">
                <button
                  type="button"
                  onClick={() => handleSort("units_sold")}
                  className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.08em] text-slate-500 transition-colors hover:text-indigo-600"
                >
                  Units Sold
                  <span className="text-[10px] text-slate-400">
                    {sortIndicator("units_sold")}
                  </span>
                </button>
              </div>,
            ]}
          >
            {sortedProducts.map((product, index) => {
              const widthPct =
                maxUnits > 0 ? (product.units_sold / maxUnits) * 100 : 0;

              return (
                <tr
                  key={product.product_id}
                  className="transition-colors hover:bg-indigo-50/40"
                >
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                        index < 3
                          ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {index + 1}
                    </span>
                  </td>

                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">
                      {product.product_name || product.product_id}
                    </p>
                    {product.product_name && (
                      <p className="font-mono text-[11px] text-slate-400">
                        {product.product_id}
                      </p>
                    )}
                  </td>

                  <td className="w-48 px-5 py-3.5">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          index < 3 ? "bg-indigo-600" : "bg-indigo-300"
                        }`}
                        style={{ width: `${Math.max(widthPct, 4)}%` }}
                      />
                    </div>
                  </td>

                  <td className="px-5 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                    {product.units_sold.toLocaleString("en-IN")}
                  </td>
                </tr>
              );
            })}
          </DataTable>
        )}
      </div>
    </ChartCard>
  );
}
