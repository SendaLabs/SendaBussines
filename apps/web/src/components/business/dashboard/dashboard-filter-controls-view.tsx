import {
  CATEGORY_PERIOD_LABELS,
  CATEGORY_PERIOD_OPTIONS,
  hasActiveDashboardFilters,
  RANGE_LABELS,
  RANGE_OPTIONS,
  REGION_LABELS,
  REGION_OPTIONS,
  type CategoryPeriod,
  type DashboardFilters,
  type Range,
  type Region,
} from "./filters";

export interface DashboardFilterControlsViewProps {
  filters: DashboardFilters;
  pending?: boolean;
  idPrefix?: string;
  onRegionChange: (region: Region) => void;
  onRangeChange: (range: Range) => void;
  onCategoryPeriodChange: (categoryPeriod: CategoryPeriod) => void;
  onReset: () => void;
}

export function DashboardFilterControlsView({
  filters,
  pending = false,
  idPrefix = "dashboard-filter",
  onRegionChange,
  onRangeChange,
  onCategoryPeriodChange,
  onReset,
}: DashboardFilterControlsViewProps) {
  const active = hasActiveDashboardFilters(filters);
  const regionId = `${idPrefix}-region`;
  const rangeId = `${idPrefix}-range`;
  const categoriesId = `${idPrefix}-categories`;

  return (
    <div
      role="group"
      aria-label="Filtros del panel"
      aria-busy={pending}
      className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-1.5">
        <label htmlFor={regionId} className="text-xs font-medium text-charcoal/65">
          Región
        </label>
        <select
          id={regionId}
          name="region"
          value={filters.region}
          disabled={pending}
          onChange={(event) => onRegionChange(event.target.value as Region)}
          className="rounded-xl border border-stone bg-white px-3 py-2 text-sm text-charcoal outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {REGION_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {REGION_LABELS[option]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-1.5">
        <label htmlFor={rangeId} className="text-xs font-medium text-charcoal/65">
          Flujo de caja
        </label>
        <select
          id={rangeId}
          name="range"
          value={filters.range}
          disabled={pending}
          onChange={(event) => onRangeChange(event.target.value as Range)}
          className="rounded-xl border border-stone bg-white px-3 py-2 text-sm text-charcoal outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {RANGE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {RANGE_LABELS[option]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-1.5">
        <label htmlFor={categoriesId} className="text-xs font-medium text-charcoal/65">
          Categorías
        </label>
        <select
          id={categoriesId}
          name="categories"
          value={filters.categoryPeriod}
          disabled={pending}
          onChange={(event) =>
            onCategoryPeriodChange(event.target.value as CategoryPeriod)
          }
          className="rounded-xl border border-stone bg-white px-3 py-2 text-sm text-charcoal outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {CATEGORY_PERIOD_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {CATEGORY_PERIOD_LABELS[option]}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={onReset}
        disabled={!active || pending}
        className="rounded-xl border border-stone bg-white px-3 py-2 text-sm font-medium text-forest transition hover:bg-cream/70 focus:outline-none focus:ring-2 focus:ring-forest/20 disabled:cursor-not-allowed disabled:opacity-45"
      >
        Restablecer
      </button>

      {pending ? (
        <span
          role="status"
          aria-live="polite"
          className="text-xs font-medium text-forest"
        >
          Actualizando…
        </span>
      ) : null}
    </div>
  );
}
