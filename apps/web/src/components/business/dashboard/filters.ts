import { z } from "zod";

export const DASHBOARD_COUNTRIES = ["AR", "CR", "US", "ES"] as const;
export type DashboardCountry = (typeof DASHBOARD_COUNTRIES)[number];

export const REGION_OPTIONS = ["global", ...DASHBOARD_COUNTRIES] as const;
export type Region = (typeof REGION_OPTIONS)[number];

export const RANGE_OPTIONS = ["12", "6"] as const;
export type Range = (typeof RANGE_OPTIONS)[number];

export const CATEGORY_PERIOD_OPTIONS = ["current", "previous"] as const;
export type CategoryPeriod = (typeof CATEGORY_PERIOD_OPTIONS)[number];

export const FILTER_PARAMS = {
  region: "region",
  range: "range",
  categoryPeriod: "categories",
} as const;

export const REGION_LABELS: Record<Region, string> = {
  global: "Global · Todos los países",
  AR: "Argentina",
  CR: "Costa Rica",
  US: "Estados Unidos",
  ES: "España",
};

export const RANGE_LABELS: Record<Range, string> = {
  "12": "Últimos 12 meses",
  "6": "Últimos 6 meses",
};

export const CATEGORY_PERIOD_LABELS: Record<CategoryPeriod, string> = {
  current: "Período actual",
  previous: "Período anterior",
};

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: unknown): unknown =>
  Array.isArray(value) ? (value as unknown[])[0] : value;

const filtersSchema = z.object({
  region: z.preprocess(first, z.enum(REGION_OPTIONS)).catch("global"),
  range: z.preprocess(first, z.enum(RANGE_OPTIONS)).catch("12"),
  categoryPeriod: z
    .preprocess(first, z.enum(CATEGORY_PERIOD_OPTIONS))
    .catch("current"),
});

export type DashboardFilters = z.infer<typeof filtersSchema>;

export const DEFAULT_DASHBOARD_FILTERS: DashboardFilters = {
  region: "global",
  range: "12",
  categoryPeriod: "current",
};

/** Unknown or malformed query values fall back to defaults instead of failing. */
export function parseDashboardFilters(
  searchParams: SearchParams,
): DashboardFilters {
  return filtersSchema.parse({
    region: searchParams[FILTER_PARAMS.region],
    range: searchParams[FILTER_PARAMS.range],
    categoryPeriod: searchParams[FILTER_PARAMS.categoryPeriod],
  });
}

export function sanitizeDashboardFilters(
  input: Partial<Record<keyof DashboardFilters, unknown>>,
): DashboardFilters {
  return filtersSchema.parse(input);
}

export function parseDashboardFiltersFromQueryString(
  queryString: string,
): DashboardFilters {
  const normalized = queryString.startsWith("?")
    ? queryString.slice(1)
    : queryString;
  const params = new URLSearchParams(normalized);
  return parseDashboardFilters({
    [FILTER_PARAMS.region]: params.get(FILTER_PARAMS.region) ?? undefined,
    [FILTER_PARAMS.range]: params.get(FILTER_PARAMS.range) ?? undefined,
    [FILTER_PARAMS.categoryPeriod]:
      params.get(FILTER_PARAMS.categoryPeriod) ?? undefined,
  });
}

export function hasActiveDashboardFilters(filters: DashboardFilters): boolean {
  return (
    filters.region !== DEFAULT_DASHBOARD_FILTERS.region ||
    filters.range !== DEFAULT_DASHBOARD_FILTERS.range ||
    filters.categoryPeriod !== DEFAULT_DASHBOARD_FILTERS.categoryPeriod
  );
}

export function updateDashboardFilters(
  current: DashboardFilters,
  patch: Partial<Record<keyof DashboardFilters, unknown>>,
): DashboardFilters {
  return sanitizeDashboardFilters({ ...current, ...patch });
}

function serializeFilterParams(
  pathname: string,
  baseParams: URLSearchParams,
  nextFilters: DashboardFilters,
): string {
  const params = new URLSearchParams(baseParams.toString());
  params.delete(FILTER_PARAMS.region);
  params.delete(FILTER_PARAMS.range);
  params.delete(FILTER_PARAMS.categoryPeriod);

  if (nextFilters.region !== DEFAULT_DASHBOARD_FILTERS.region) {
    params.set(FILTER_PARAMS.region, nextFilters.region);
  }
  if (nextFilters.range !== DEFAULT_DASHBOARD_FILTERS.range) {
    params.set(FILTER_PARAMS.range, nextFilters.range);
  }
  if (nextFilters.categoryPeriod !== DEFAULT_DASHBOARD_FILTERS.categoryPeriod) {
    params.set(FILTER_PARAMS.categoryPeriod, nextFilters.categoryPeriod);
  }

  const search = params.toString();
  return search.length > 0 ? `${pathname}?${search}` : pathname;
}

export function buildDashboardFiltersHref(
  pathname: string,
  currentQueryString: string,
  patch: Partial<Record<keyof DashboardFilters, unknown>>,
): string {
  const normalized = currentQueryString.startsWith("?")
    ? currentQueryString.slice(1)
    : currentQueryString;
  const baseParams = new URLSearchParams(normalized);
  const currentFilters = parseDashboardFiltersFromQueryString(normalized);
  const nextFilters = updateDashboardFilters(currentFilters, patch);
  return serializeFilterParams(pathname, baseParams, nextFilters);
}

export function buildResetDashboardFiltersHref(
  pathname: string,
  currentQueryString = "",
): string {
  const normalized = currentQueryString.startsWith("?")
    ? currentQueryString.slice(1)
    : currentQueryString;
  const baseParams = new URLSearchParams(normalized);
  return serializeFilterParams(pathname, baseParams, DEFAULT_DASHBOARD_FILTERS);
}
