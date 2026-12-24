import assert from "node:assert/strict";
import { describe, it } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { DashboardFilterControlsView } from "./dashboard-filter-controls-view";
import {
  buildDashboardFiltersHref,
  buildResetDashboardFiltersHref,
  DEFAULT_DASHBOARD_FILTERS,
  hasActiveDashboardFilters,
  parseDashboardFilters,
  parseDashboardFiltersFromQueryString,
  updateDashboardFilters,
} from "./filters";

describe("dashboard filter parsing and URL state", () => {
  it("parses valid region, range, and categories query parameters", () => {
    assert.deepEqual(
      parseDashboardFilters({
        region: "US",
        range: "6",
        categories: "previous",
      }),
      {
        region: "US",
        range: "6",
        categoryPeriod: "previous",
      },
    );
  });

  it("falls back to documented defaults for unknown, malformed, or array values", () => {
    assert.deepEqual(
      parseDashboardFilters({
        region: "BR",
        range: "24",
        categories: "annual",
      }),
      DEFAULT_DASHBOARD_FILTERS,
    );
    assert.deepEqual(
      parseDashboardFilters({
        region: ["CR", "US"],
        range: ["6", "12"],
        categories: ["previous"],
      }),
      { region: "CR", range: "6", categoryPeriod: "previous" },
    );
  });

  it("preserves existing filters and strips invalid query values when changing one control", () => {
    const step1 = buildDashboardFiltersHref("/empresas/panel", "", {
      region: "AR",
    });
    assert.equal(step1, "/empresas/panel?region=AR");

    const step2 = buildDashboardFiltersHref(
      "/empresas/panel",
      "region=AR",
      { range: "6" },
    );
    assert.equal(step2, "/empresas/panel?region=AR&range=6");

    const step3 = buildDashboardFiltersHref(
      "/empresas/panel",
      "region=AR&range=6",
      { categoryPeriod: "previous" },
    );
    assert.equal(
      step3,
      "/empresas/panel?region=AR&range=6&categories=previous",
    );

    const sanitized = buildDashboardFiltersHref(
      "/empresas/panel",
      "?region=INVALID&range=999&categories=previous&view=compact",
      { region: "ES" },
    );
    assert.equal(
      sanitized,
      "/empresas/panel?view=compact&region=ES&categories=previous",
    );
  });

  it("supports browser history round-trips and resets active filters cleanly", () => {
    const historyStack = [
      "/empresas/panel",
      "/empresas/panel?region=CR",
      "/empresas/panel?region=CR&range=6&categories=previous",
    ];

    const states = historyStack.map((url) =>
      parseDashboardFiltersFromQueryString(url.split("?")[1] ?? ""),
    );
    assert.deepEqual(states[0], DEFAULT_DASHBOARD_FILTERS);
    assert.deepEqual(states[1], {
      region: "CR",
      range: "12",
      categoryPeriod: "current",
    });
    assert.deepEqual(states[2], {
      region: "CR",
      range: "6",
      categoryPeriod: "previous",
    });

    assert.equal(hasActiveDashboardFilters(states[0]), false);
    assert.equal(hasActiveDashboardFilters(states[2]), true);
    assert.deepEqual(
      updateDashboardFilters(states[2], { region: "UNKNOWN" }),
      { region: "global", range: "6", categoryPeriod: "previous" },
    );
    assert.equal(
      buildResetDashboardFiltersHref(
        "/empresas/panel",
        "region=CR&range=6&categories=previous&tab=summary",
      ),
      "/empresas/panel?tab=summary",
    );
    assert.equal(
      buildResetDashboardFiltersHref(
        "/empresas/panel",
        "region=CR&range=6&categories=previous",
      ),
      "/empresas/panel",
    );
  });
});

describe("DashboardFilterControlsView component markup", () => {
  const noop = () => undefined;

  it("renders accessible region, range, and category controls with default disabled reset", () => {
    const html = renderToStaticMarkup(
      React.createElement(DashboardFilterControlsView, {
        filters: DEFAULT_DASHBOARD_FILTERS,
        idPrefix: "panel",
        onRegionChange: noop,
        onRangeChange: noop,
        onCategoryPeriodChange: noop,
        onReset: noop,
      }),
    );

    assert.match(html, /aria-label="Filtros del panel"/);
    assert.match(html, /<label[^>]*for="panel-region"[^>]*>Región<\/label>/);
    assert.match(html, /<label[^>]*for="panel-range"[^>]*>Flujo de caja<\/label>/);
    assert.match(html, /<label[^>]*for="panel-categories"[^>]*>Categorías<\/label>/);
    for (const region of ["global", "AR", "CR", "US", "ES"]) {
      assert.match(html, new RegExp(`value="${region}"`));
    }
    for (const range of ["12", "6"]) {
      assert.match(html, new RegExp(`value="${range}"`));
    }
    for (const period of ["current", "previous"]) {
      assert.match(html, new RegExp(`value="${period}"`));
    }
    assert.match(html, /<button[^>]*disabled=""[^>]*>Restablecer<\/button>/);
  });

  it("enables reset when filters are active and disables controls during pending refresh", () => {
    const activeHtml = renderToStaticMarkup(
      React.createElement(DashboardFilterControlsView, {
        filters: { region: "US", range: "6", categoryPeriod: "previous" },
        onRegionChange: noop,
        onRangeChange: noop,
        onCategoryPeriodChange: noop,
        onReset: noop,
      }),
    );
    assert.doesNotMatch(
      activeHtml,
      /<button[^>]*disabled=""[^>]*>Restablecer<\/button>/,
    );
    assert.match(activeHtml, /<option value="US" selected="">Estados Unidos<\/option>/);
    assert.match(activeHtml, /<option value="6" selected="">Últimos 6 meses<\/option>/);
    assert.match(
      activeHtml,
      /<option value="previous" selected="">Período anterior<\/option>/,
    );

    const pendingHtml = renderToStaticMarkup(
      React.createElement(DashboardFilterControlsView, {
        filters: { region: "US", range: "6", categoryPeriod: "previous" },
        pending: true,
        onRegionChange: noop,
        onRangeChange: noop,
        onCategoryPeriodChange: noop,
        onReset: noop,
      }),
    );
    assert.match(pendingHtml, /aria-busy="true"/);
    assert.match(pendingHtml, /role="status"[^>]*aria-live="polite"[^>]*>Actualizando…/);
    assert.equal((pendingHtml.match(/disabled=""/g) ?? []).length, 4);
  });
});
