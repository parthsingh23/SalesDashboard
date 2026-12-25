"use client";

import { useId, useRef, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type { Granularity, SalesTrend } from "@/types/analytics";
import ChartCard from "@/components/ChartCard";
import Icon from "@/components/icons";

type Metric = "total_revenue" | "units_sold" | "sales_records";

interface RevenueChartProps {
  initialData: SalesTrend[];
  startDate?: string;
  endDate?: string;
}

const METRICS: Array<{ key: Metric; label: string; color: string }> = [
  { key: "total_revenue", label: "Revenue", color: "#4f46e5" },
  { key: "units_sold", label: "Units", color: "#7c3aed" },
  { key: "sales_records", label: "Records", color: "#059669" },
];

const revenueFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const compactFormat = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export default function RevenueChart({
  initialData,
  startDate,
  endDate,
}: RevenueChartProps) {
  const gradientId = useId();
  const [granularity, setGranularity] = useState<Granularity>("monthly");
  const [metric, setMetric] = useState<Metric>("total_revenue");

  const [data, setData] = useState<SalesTrend[]>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  async function handleGranularityChange(nextGranularity: Granularity) {
    if (nextGranularity === granularity) {
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setGranularity(nextGranularity);

    if (nextGranularity === "monthly") {
      setData(initialData);
      setError(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      params.set("granularity", nextGranularity);

      if (startDate) {
        params.set("start_date", startDate);
      }

      if (endDate) {
        params.set("end_date", endDate);
      }

      const response = await fetch(`/api/sales/trend?${params.toString()}`, {
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error("Failed to load sales trend");
      }

      const newData: SalesTrend[] = await response.json();
      setData(newData);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setError("Failed to load sales trend.");
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }

  const activeMetric =
    METRICS.find((item) => item.key === metric) ?? METRICS[0];

  return (
    <ChartCard
      title="Sales Trend"
      description="Performance over time by revenue, units sold, or sales records."
      action={
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-xl bg-slate-100/80 p-1">
            {METRICS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setMetric(item.key)}
                aria-pressed={metric === item.key}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  metric === item.key
                    ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["daily", "weekly", "monthly", "yearly"] as Granularity[]).map(
              (option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleGranularityChange(option)}
                  aria-pressed={granularity === option}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 ${
                    granularity === option
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                      : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                  }`}
                >
                  {option}
                </button>
              ),
            )}
          </div>
        </div>
      }
    >
      <div className="h-72 min-w-0 sm:h-80">
        {loading && (
          <div
            role="status"
            className="flex h-full items-center justify-center gap-2 text-sm text-slate-500"
          >
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
            Loading chart...
          </div>
        )}

        {error && !loading && (
          <div
            role="alert"
            className="flex h-full items-center justify-center text-sm font-medium text-red-600"
          >
            {error}
          </div>
        )}

        {!loading && !error && data.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Icon name="average" className="h-5 w-5" />
            </span>
            <p className="text-sm font-semibold text-slate-700">
              No sales data for this period
            </p>
            <p className="text-xs text-slate-500">
              Adjust the reporting period to view trends.
            </p>
          </div>
        )}

        {!loading && !error && data.length > 0 && (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 8, right: 12, left: 4, bottom: 8 }}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={activeMetric.color}
                    stopOpacity={0.22}
                  />
                  <stop
                    offset="95%"
                    stopColor={activeMetric.color}
                    stopOpacity={0.01}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="#e2e8f0"
                strokeDasharray="4 4"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 11 }}
                tickMargin={10}
                minTickGap={24}
                tickFormatter={(value: string) => {
                  const date = new Date(value);

                  if (Number.isNaN(date.getTime())) {
                    return value;
                  }

                  return date.toLocaleDateString("en-IN", {
                    month: "short",
                    day: granularity === "daily" ? "numeric" : undefined,
                    year: granularity === "daily" ? undefined : "2-digit",
                    timeZone: "UTC",
                  });
                }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 11 }}
                tickFormatter={(value: number) => compactFormat.format(value)}
                width={54}
              />

              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) {
                    return null;
                  }

                  const point = payload[0].payload as SalesTrend;

                  return (
                    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                      <p className="mb-2 text-xs font-semibold text-slate-500">
                        {point.date}
                      </p>

                      <div className="space-y-1 text-xs tabular-nums">
                        <p className="flex items-center justify-between gap-4 font-semibold text-indigo-700">
                          <span>Revenue</span>
                          <span>
                            {revenueFormat.format(Number(point.total_revenue))}
                          </span>
                        </p>

                        <p className="flex items-center justify-between gap-4 text-slate-600">
                          <span>Units sold</span>
                          <span className="font-semibold text-slate-900">
                            {Number(point.units_sold).toLocaleString("en-IN")}
                          </span>
                        </p>

                        <p className="flex items-center justify-between gap-4 text-slate-600">
                          <span>Sales records</span>
                          <span className="font-semibold text-slate-900">
                            {Number(point.sales_records).toLocaleString("en-IN")}
                          </span>
                        </p>

                        <p className="flex items-center justify-between gap-4 text-slate-600">
                          <span>Delivered qty</span>
                          <span className="font-semibold text-slate-900">
                            {Number(point.total_delivered_qty).toLocaleString(
                              "en-IN",
                            )}
                          </span>
                        </p>
                      </div>
                    </div>
                  );
                }}
              />

              <Area
                type="monotone"
                dataKey={activeMetric.key}
                name={activeMetric.label}
                stroke={activeMetric.color}
                strokeWidth={2.5}
                fill={`url(#${gradientId})`}
                dot={{
                  r: 2.5,
                  fill: "#ffffff",
                  stroke: activeMetric.color,
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 5,
                  fill: activeMetric.color,
                  stroke: "#ffffff",
                  strokeWidth: 2,
                }}
                connectNulls={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </ChartCard>
  );
}
