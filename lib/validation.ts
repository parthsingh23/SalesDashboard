import type { Granularity } from "@/types/analytics";

const ALLOWED_GRANULARITIES = new Set<Granularity>([
  "daily",
  "weekly",
  "monthly",
  "yearly",
]);

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseGranularity(
  value: string | null | undefined,
  fallback: Granularity = "monthly",
): Granularity {
  if (value && ALLOWED_GRANULARITIES.has(value as Granularity)) {
    return value as Granularity;
  }

  return fallback;
}

export function isValidIsoDate(value: string | null | undefined): value is string {
  if (!value || !ISO_DATE_PATTERN.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function parseLimit(
  value: string | null | undefined,
  fallback = 10,
  min = 1,
  max = 100,
): number {
  const parsed = Number(value);

  if (!Number.isInteger(parsed)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, parsed));
}
