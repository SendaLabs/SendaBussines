import {
  supplierPaymentCanBeFunded,
  supplierPaymentCanBeReleased,
  type BusinessDashboard,
  type BusinessPaymentStatus,
} from "@senda/shared";

import { DashboardFilterControls } from "@/components/business/dashboard/dashboard-filter-controls";
import {
  CATEGORY_PERIOD_LABELS,
  type DashboardFilters,
} from "@/components/business/dashboard/filters";
import { FundEscrowButton } from "@/components/business/dashboard/fund-escrow-button";
import { NewSupplierPaymentButton } from "@/components/business/dashboard/new-supplier-payment-dialog";
import { PanelShell } from "@/components/business/dashboard/panel-shell";
import { ReleaseMilestoneButton } from "@/components/business/dashboard/release-milestone-button";
import type { SessionSigner } from "@/lib/session-signer";
import { BUSINESS_DASHBOARD_PATH } from "@/lib/site";
import { cn } from "@/lib/utils";

const money = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const pct = new Intl.NumberFormat("es-AR", {
  style: "percent",
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
});

const CATEGORY_LABELS: Record<string, string> = {
  software: "Software",
  services: "Servicios",
  marketing: "Marketing",
  operations: "Operaciones",
  people: "RRHH",
  other: "Otros",
};

const STATUS_LABELS: Record<BusinessPaymentStatus, string> = {
  pending: "Pendiente",
  scheduled: "Programado",
  approved: "Aprobado",
  released: "Liberado",
};

const ACTIVITY_LABELS = {
  supplierPayment: "Pago a proveedor",
  internationalTransfer: "Transferencia internacional",
  fundsReceived: "Fondos recibidos",
  cardSpend: "Consumo con tarjeta",
} as const;

const COUNTRY_LABELS: Record<string, string> = {
  AR: "Argentina",
  CR: "Costa Rica",
  US: "Estados Unidos",
  ES: "España",
  global: "Global · Todos los países",
};

export function BusinessDashboardPage({
  data,
  filters,
  treasuryAccount,
  signer,
}: {
  data: BusinessDashboard;
  filters: DashboardFilters;
  treasuryAccount: string;
  signer: SessionSigner;
}) {
  return (
    <PanelShell signer={signer} active={BUSINESS_DASHBOARD_PATH}>
          <main
            id="panel"
            tabIndex={-1}
            className="mx-auto w-full max-w-[1520px] space-y-5 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8"
          >
            <Header
              data={data}
              filters={filters}
              treasuryAccount={treasuryAccount}
              signer={signer}
            />
            <KpiGrid data={data} />

            <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,0.8fr)]">
              <CashFlow points={data.cashFlow} range={filters.range} />
              <Categories data={data} categoryPeriod={filters.categoryPeriod} />
              <Cards data={data} />
            </div>

            <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1.1fr)_minmax(0,0.75fr)]">
              <Upcoming data={data} />
              <Activity data={data} />
              <Countries data={data} region={filters.region} />
            </div>
          </main>
    </PanelShell>
  );
}

function Header({
  data,
  filters,
  treasuryAccount,
  signer,
}: {
  data: BusinessDashboard;
  filters: DashboardFilters;
  treasuryAccount: string;
  signer: SessionSigner;
}) {
  return (
    <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
      <div>
        <div className="mb-2 inline-flex items-center gap-2">
          <span className="rounded-full bg-forest/10 px-2.5 py-0.5 text-[0.68rem] font-medium tracking-wide text-forest uppercase">
            Demo
          </span>
          <span className="text-xs text-charcoal/55">
            Datos de ejemplo. Montos en USD.
          </span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-forest sm:text-[1.75rem]">
          {signer.personal ? `Buenas, ${signer.name.split(/\s+/)[0]}.` : "Buenas."}
        </h1>
        <p className="mt-1 text-sm text-charcoal/65">
          Acá tenés el resumen de tu operación.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <DashboardFilterControls filters={filters} />
        <span className="rounded-xl border border-stone bg-white px-3 py-2 text-sm text-charcoal">
          {data.period.from.slice(8)}/{data.period.from.slice(5, 7)} –{" "}
          {data.period.to.slice(8)}/{data.period.to.slice(5, 7)}
        </span>
        <NewSupplierPaymentButton treasuryAccount={treasuryAccount} />
      </div>
    </div>
  );
}

function KpiGrid({ data }: { data: BusinessDashboard }) {
  const items = [
    {
      label: "Saldo total",
      value: money.format(data.kpis.balance.value),
      hint: `${pct.format(data.kpis.balance.change)} vs. mes anterior`,
    },
    {
      label: "Por pagar",
      value: money.format(data.kpis.payable.value),
      hint: `${data.kpis.payable.invoices} facturas · próximo vencimiento`,
    },
    {
      label: "Gastos este mes",
      value: money.format(data.kpis.spend.value),
      hint: `${pct.format(data.kpis.spend.change)} vs. mes anterior`,
    },
    {
      label: "Pagos internacionales",
      value: money.format(data.kpis.international.value),
      hint: `${data.kpis.international.payments} pagos procesados`,
    },
  ];

  return (
    <section
      aria-label="Indicadores principales"
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      {items.map((item) => (
        <article
          key={item.label}
          className="rounded-2xl border border-stone/80 bg-white px-4 py-4 shadow-[0_1px_0_rgba(23,25,24,0.04)]"
        >
          <p className="text-sm text-charcoal/55">{item.label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-forest">
            {item.value}
          </p>
          <p className="mt-1 text-xs text-charcoal/50">{item.hint}</p>
        </article>
      ))}
    </section>
  );
}

function Panel({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-stone/80 bg-white p-4 shadow-[0_1px_0_rgba(23,25,24,0.04)] sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-forest">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function CashFlow({
  points,
  range,
}: {
  points: BusinessDashboard["cashFlow"];
  range: DashboardFilters["range"];
}) {
  const slice = range === "6" ? points.slice(-6) : points;
  const max = Math.max(...slice.flatMap((p) => [p.income, p.expenses]), 1);

  return (
    <Panel
      title="Flujo de caja"
      action={
        <span className="text-xs text-charcoal/55">
          {range === "6" ? "Últimos 6 meses" : "Últimos 12 meses"}
        </span>
      }
    >
      <div className="flex h-44 items-end gap-1.5 sm:gap-2">
        {slice.map((point) => (
          <div key={point.month} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <div className="flex h-36 w-full items-end justify-center gap-0.5">
              <span
                className="w-[45%] rounded-t-md bg-forest/85"
                style={{ height: `${(point.income / max) * 100}%` }}
                title={`Ingresos ${money.format(point.income)}`}
              />
              <span
                className="w-[45%] rounded-t-md bg-stone"
                style={{ height: `${(point.expenses / max) * 100}%` }}
                title={`Gastos ${money.format(point.expenses)}`}
              />
            </div>
            <span className="text-[0.58rem] text-charcoal/45">
              {point.month.slice(5)}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-4 text-xs text-charcoal/60">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-forest/85" /> Ingresos
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-stone" /> Gastos
        </span>
      </div>
    </Panel>
  );
}

function Categories({
  data,
  categoryPeriod,
}: {
  data: BusinessDashboard;
  categoryPeriod: DashboardFilters["categoryPeriod"];
}) {
  const total = data.categories.slices.reduce((sum, s) => sum + s.amount, 0) || 1;
  const periodLabel = data.categories.month
    ? `${CATEGORY_PERIOD_LABELS[categoryPeriod]} · ${data.categories.month}`
    : CATEGORY_PERIOD_LABELS[categoryPeriod];
  return (
    <Panel
      title="Gastos por categoría"
      action={<span className="text-xs text-charcoal/55">{periodLabel}</span>}
    >
      <ul className="space-y-3">
        {data.categories.slices.map((slice) => {
          const share = slice.amount / total;
          return (
            <li key={slice.key}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="text-charcoal">
                  {CATEGORY_LABELS[slice.key] ?? slice.key}
                </span>
                <span className="font-medium text-forest">
                  {money.format(slice.amount)}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-cream-deep">
                <div
                  className="h-full rounded-full bg-forest"
                  style={{ width: `${share * 100}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function Cards({ data }: { data: BusinessDashboard }) {
  return (
    <Panel title="Tarjetas corporativas">
      <div className="rounded-2xl bg-gradient-to-br from-[#1b4a43] to-[#0c241f] p-4 text-white">
        <p className="text-xs tracking-[0.16em] uppercase text-white/65">Senda</p>
        <p className="mt-8 font-mono text-lg tracking-[0.28em]">
          •••• {data.cards.last4}
        </p>
        <div className="mt-6 flex items-end justify-between text-sm">
          <span className="text-white/70">{data.cards.currency}</span>
          <span className="italic">VISA</span>
        </div>
      </div>
      <p className="mt-3 text-sm text-charcoal/65">
        {data.cards.active}/{data.cards.total} tarjetas activas
      </p>
    </Panel>
  );
}

function Upcoming({ data }: { data: BusinessDashboard }) {
  return (
    <Panel title="Próximos pagos">
      {data.upcomingPayments.length === 0 ? (
        <p className="text-sm text-charcoal/55">
          No hay pagos programados para este país.
        </p>
      ) : (
        <ul className="divide-y divide-stone/70">
          {data.upcomingPayments.map((payment) => (
            <li key={payment.id} className="py-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-charcoal">
                    {payment.supplier}
                  </p>
                  <p className="text-xs text-charcoal/50">
                    {payment.dueDate === data.today ? "Hoy" : payment.dueDate} ·{" "}
                    {COUNTRY_LABELS[payment.country]}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-forest">
                    {money.format(payment.amount)}
                  </p>
                  <p className="text-xs text-charcoal/50">
                    {STATUS_LABELS[payment.status]}
                  </p>
                </div>
              </div>
              {supplierPaymentCanBeFunded(payment) ? (
                <FundEscrowButton paymentId={payment.id} />
              ) : null}
              {supplierPaymentCanBeReleased(payment) ? (
                <ReleaseMilestoneButton paymentId={payment.id} />
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function Activity({ data }: { data: BusinessDashboard }) {
  return (
    <Panel title="Actividad reciente">
      {data.activity.length === 0 ? (
        <p className="text-sm text-charcoal/55">
          No hay movimientos recientes para este país.
        </p>
      ) : (
        <ul className="divide-y divide-stone/70">
          {data.activity.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 py-3 text-sm"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-charcoal">
                  {ACTIVITY_LABELS[item.kind]} · {item.counterparty}
                </p>
                <p className="text-xs text-charcoal/50">
                  De {COUNTRY_LABELS[item.from]} a {COUNTRY_LABELS[item.to]}
                </p>
              </div>
              <p
                className={cn(
                  "shrink-0 font-medium",
                  item.amount >= 0 ? "text-forest" : "text-charcoal",
                )}
              >
                {money.format(item.amount)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function Countries({
  data,
  region,
}: {
  data: BusinessDashboard;
  region: DashboardFilters["region"];
}) {
  const volumes =
    region === "global"
      ? data.countryVolumes
      : data.countryVolumes.filter((item) => item.country === region);

  return (
    <Panel title="Operación por país">
      <ul className="space-y-3">
        {volumes.map((item) => (
          <li
            key={item.country}
            className="flex items-center justify-between rounded-xl bg-cream/60 px-3 py-2.5 text-sm"
          >
            <span className="font-medium text-charcoal">
              {COUNTRY_LABELS[item.country]}
            </span>
            <span className="text-forest">{money.format(item.amount)}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
