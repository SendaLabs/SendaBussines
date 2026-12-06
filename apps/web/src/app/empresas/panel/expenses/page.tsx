import type { Metadata } from "next";
import { Suspense } from "react";

import { NewExpenseForm } from "@/components/business/dashboard/new-expense-form";
import { PanelShell } from "@/components/business/dashboard/panel-shell";
import { loadBusinessSession } from "@/lib/business-dashboard";
import { requireBusinessSession } from "@/lib/session";
import { sessionSigner } from "@/lib/session-signer";
import { BUSINESS_EXPENSES_PATH } from "@/lib/site";

export const metadata: Metadata = {
  title: "Expenses",
  description: "New expense",
  robots: { index: false, follow: false },
};

async function ExpensesContent() {
  await requireBusinessSession();
  const session = await loadBusinessSession();
  return (
    <PanelShell signer={sessionSigner(session)} active={BUSINESS_EXPENSES_PATH}>
      <main id="panel" tabIndex={-1} className="px-4 py-8 outline-none sm:px-8 lg:px-10">
        <NewExpenseForm />
      </main>
    </PanelShell>
  );
}

export default function ExpensesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#f3f1ea] text-sm text-charcoal/60">
          Cargando panel…
        </div>
      }
    >
      <ExpensesContent />
    </Suspense>
  );
}
