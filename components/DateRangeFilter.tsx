"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import Icon from "@/components/icons";
import { trackEvent } from "@/lib/analytics";

const MIN_DATE = "2022-01-01";
const MAX_DATE = "2024-12-31";

const PRESETS = [
  { label: "2022", start: "2022-01-01", end: "2022-12-31" },
  { label: "2023", start: "2023-01-01", end: "2023-12-31" },
  { label: "2024", start: "2024-01-01", end: "2024-12-31" },
];

export default function DateRangeFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [startDate, setStartDate] = useState(
    searchParams.get("start_date") || "",
  );

  const [endDate, setEndDate] = useState(searchParams.get("end_date") || "");

  const [error, setError] = useState<string | null>(null);

  const activePreset = PRESETS.find(
    (preset) => preset.start === startDate && preset.end === endDate,
  )?.label;

  function applyRange(start: string, end: string) {
    const params = new URLSearchParams();

    params.set("start_date", start);
    params.set("end_date", end);

    trackEvent("filter_changed", {
      filter_type: "date_range",
      start_date: start,
      end_date: end,
    });

    router.push(`/?${params.toString()}`);
  }

  function applyFilter() {
    setError(null);

    if (!startDate || !endDate) {
      setError("Please enter both start and end dates.");
      return;
    }

    if (
      startDate < MIN_DATE ||
      startDate > MAX_DATE ||
      endDate < MIN_DATE ||
      endDate > MAX_DATE
    ) {
      setError(
        "Please enter a date valid for the database. Available data is from 01-01-2022 to 31-12-2024.",
      );
      return;
    }

    if (startDate > endDate) {
      setError("Start date cannot be later than the end date.");
      return;
    }

    applyRange(startDate, endDate);
  }

  function clearFilter() {
    setStartDate("");
    setEndDate("");
    setError(null);

    trackEvent("filter_changed", {
      filter_type: "date_range",
      action: "clear",
    });

    router.push("/");
  }

  function applyPreset(start: string, end: string) {
    setStartDate(start);
    setEndDate(end);
    setError(null);
    applyRange(start, end);
  }

  const inputClasses =
    "min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100 sm:w-auto";

  return (
    <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-200/40 sm:p-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
            <Icon name="calendar" className="h-4 w-4" />
          </span>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Reporting period
            </h2>
            <p className="text-xs leading-5 text-slate-500">
              Narrow the dashboard to a specific date range.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400">Quick select</span>

          {PRESETS.map((preset) => {
            const isActive = activePreset === preset.label;

            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset.start, preset.end)}
                aria-pressed={isActive}
                className={`min-h-8 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                    : "bg-slate-50 text-slate-600 ring-1 ring-slate-200 hover:bg-indigo-50 hover:text-indigo-700"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="min-w-0">
          <label
            htmlFor="start-date"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            From
          </label>

          <input
            id="start-date"
            type="date"
            min={MIN_DATE}
            max={MAX_DATE}
            value={startDate}
            onChange={(event) => {
              setStartDate(event.target.value);
              setError(null);
            }}
            className={inputClasses}
          />
        </div>

        <div className="min-w-0">
          <label
            htmlFor="end-date"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            To
          </label>

          <input
            id="end-date"
            type="date"
            min={MIN_DATE}
            max={MAX_DATE}
            value={endDate}
            onChange={(event) => {
              setEndDate(event.target.value);
              setError(null);
            }}
            className={inputClasses}
          />
        </div>

        <button
          type="button"
          onClick={applyFilter}
          className="min-h-11 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2"
        >
          Apply filter
        </button>

        <button
          type="button"
          onClick={clearFilter}
          className="min-h-11 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2"
        >
          Clear
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-600">
          {error}
        </p>
      )}
    </section>
  );
}
