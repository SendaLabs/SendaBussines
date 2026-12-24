"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useId, useOptimistic, useTransition } from "react";

import { BUSINESS_DASHBOARD_PATH } from "@/lib/site";
import { DashboardFilterControlsView } from "./dashboard-filter-controls-view";
import {
  buildDashboardFiltersHref,
  buildResetDashboardFiltersHref,
  DEFAULT_DASHBOARD_FILTERS,
  updateDashboardFilters,
  type DashboardFilters,
} from "./filters";

export function DashboardFilterControls({
  filters,
}: {
  filters: DashboardFilters;
}) {
  const router = useRouter();
  const pathname = usePathname() || BUSINESS_DASHBOARD_PATH;
  const searchParams = useSearchParams();
  const idPrefix = useId();
  const [isPending, startTransition] = useTransition();
  const [optimisticFilters, setOptimisticFilters] = useOptimistic(filters);

  function applyPatch(patch: Partial<DashboardFilters>) {
    const currentQuery = searchParams.toString();
    const nextFilters = updateDashboardFilters(optimisticFilters, patch);
    const nextHref = buildDashboardFiltersHref(pathname, currentQuery, patch);

    startTransition(() => {
      setOptimisticFilters(nextFilters);
      router.push(nextHref, { scroll: false });
    });
  }

  function handleReset() {
    const currentQuery = searchParams.toString();
    const resetHref = buildResetDashboardFiltersHref(pathname, currentQuery);

    startTransition(() => {
      setOptimisticFilters(DEFAULT_DASHBOARD_FILTERS);
      router.push(resetHref, { scroll: false });
    });
  }

  return (
    <DashboardFilterControlsView
      filters={optimisticFilters}
      pending={isPending}
      idPrefix={idPrefix}
      onRegionChange={(region) => applyPatch({ region })}
      onRangeChange={(range) => applyPatch({ range })}
      onCategoryPeriodChange={(categoryPeriod) =>
        applyPatch({ categoryPeriod })
      }
      onReset={handleReset}
    />
  );
}
