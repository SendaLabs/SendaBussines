import {
  ArrowLeftRight,
  Blocks,
  ChartColumn,
  CreditCard,
  House,
  Landmark,
  ListChecks,
  Receipt,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { MobileNav } from "@/components/business/dashboard/mobile-nav";
import { LogoutButton } from "@/components/business/dashboard/logout-button";
import type { SessionSigner } from "@/lib/session-signer";
import { BUSINESS_DASHBOARD_PATH, BUSINESS_EXPENSES_PATH, BUSINESS_REVIEW_PATH } from "@/lib/site";
import logoBlanco from "@/components/senda-logo-horizontal-blanco.png";

const NAV: readonly {
  label: string;
  icon: LucideIcon;
  href?: string;
  soon?: boolean;
}[] = [
  { label: "Inicio", icon: House, href: BUSINESS_DASHBOARD_PATH },
  { label: "Pagos", icon: ArrowLeftRight, soon: true },
  { label: "Expenses", icon: Receipt, href: BUSINESS_EXPENSES_PATH },
  { label: "Review queue", icon: ListChecks, href: BUSINESS_REVIEW_PATH },
  { label: "Tarjetas", icon: CreditCard, soon: true },
  { label: "Tesorería", icon: Landmark, soon: true },
  { label: "Reportes", icon: ChartColumn, soon: true },
  { label: "Integraciones", icon: Blocks, soon: true },
];

export function PanelShell({
  signer,
  active,
  children,
}: {
  signer: SessionSigner;
  active: string;
  children: React.ReactNode;
}) {
  const sidebar = <Sidebar signer={signer} active={active} />;

  return (
    <>
      <a
        href="#panel"
        className="sr-only z-[60] rounded-lg bg-forest px-4 py-2 text-cream focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar al contenido
      </a>

      <div className="min-h-dvh bg-[#f3f1ea] lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
        <aside className="sticky top-0 hidden h-dvh overflow-y-auto bg-[#061f1b] text-white lg:block">
          {sidebar}
        </aside>

        <div className="min-w-0">
          <div className="sticky top-0 z-40 flex h-16 items-center justify-between bg-[#061f1b] px-4 lg:hidden">
            <Link
              href={BUSINESS_DASHBOARD_PATH}
              aria-label="Senda Business, inicio"
              className="flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            >
              <Image
                src={logoBlanco}
                alt=""
                className="h-6 w-auto"
                sizes="140px"
                priority
              />
              <span className="border-l border-white/30 pl-2.5 text-sm text-white/75">
                business
              </span>
            </Link>
            <MobileNav>{sidebar}</MobileNav>
          </div>
          {children}
        </div>
      </div>
    </>
  );
}

function Sidebar({ signer, active }: { signer: SessionSigner; active: string }) {
  return (
    <div className="flex h-full flex-col px-4 pt-6 pb-4">
      <Link
        href={BUSINESS_DASHBOARD_PATH}
        aria-label="Senda Business, inicio"
        className="flex w-fit items-center gap-2.5 rounded-lg px-2 outline-none focus-visible:ring-2 focus-visible:ring-white/40"
      >
        <Image
          src={logoBlanco}
          alt=""
          className="h-6 w-auto"
          sizes="140px"
        />
        <span className="border-l border-white/30 pl-2.5 text-sm text-white/75">
          business
        </span>
      </Link>

      <nav aria-label="Secciones del panel" className="mt-9">
        <ul className="space-y-1">
          {NAV.map(({ label, icon: Icon, href, soon }) => (
            <li key={label}>
              {soon || !href ? (
                <span className="flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm text-white/60">
                  <Icon className="size-[1.1rem]" strokeWidth={1.75} aria-hidden />
                  <span className="flex-1">{label}</span>
                  <span className="rounded-full bg-white/8 px-2 py-0.5 text-[0.65rem] text-white/55">
                    Pronto
                  </span>
                </span>
              ) : (
                <Link
                  href={href}
                  aria-current={href === active ? "page" : undefined}
                  className={
                    href === active
                      ? "flex min-h-10 items-center gap-3 rounded-xl bg-white/10 px-3 text-sm font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                      : "flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm text-white/80 outline-none hover:bg-white/6 focus-visible:ring-2 focus-visible:ring-white/40"
                  }
                >
                  <Icon className="size-[1.1rem]" strokeWidth={1.75} aria-hidden />
                  {label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto pt-8">
        <div className="flex items-center gap-3 rounded-xl bg-white/6 px-3 py-3">
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#3f8a72] text-sm font-semibold"
            aria-hidden
          >
            {signer.name.charAt(0).toLocaleUpperCase("es")}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{signer.name}</p>
            {signer.personal ? (
              <p className="truncate text-xs text-white/60">{signer.account}</p>
            ) : null}
          </div>
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
