"use client";

import { ArrowLeft, ArrowRight, Check, ChevronDown, Paperclip, TriangleAlert, Upload } from "lucide-react";
import Link from "next/link";
import { useId, useRef, useState } from "react";

import { BUSINESS_EXPENSES_PATH } from "@/lib/site";

const PURPOSE_LIMIT = 120;
const MEAL_LIMIT = 150;
const RECEIPT_THRESHOLD = 75;

const CATEGORIES = ["Meals & entertainment", "Software", "Travel", "Office", "Other"] as const;
const PROJECTS = ["Q4 · Product offsite", "Q4 · General", "Q3 · Launch"] as const;
const PAID_WITH = ["Personal card · reimburse me", "Company card", "Cash"] as const;

const SAMPLE_PURPOSE = "Team breakfast on day 2 of the planning offsite.";

function formatPurchaseDate(iso: string): string {
  const date = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function NewExpenseForm() {
  const purposeId = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [merchant, setMerchant] = useState("Tierra Café Roasters");
  const [purchasedOn, setPurchasedOn] = useState("2026-12-03");
  const [amount, setAmount] = useState("86.40");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Meals & entertainment");
  const [project, setProject] = useState<(typeof PROJECTS)[number]>("Q4 · Product offsite");
  const [paidWith, setPaidWith] = useState<(typeof PAID_WITH)[number]>("Personal card · reimburse me");
  const [purpose, setPurpose] = useState(SAMPLE_PURPOSE);
  const [receiptName, setReceiptName] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const numericAmount = Number(amount);
  const amountValue = Number.isFinite(numericAmount) ? numericAmount : 0;
  const withinMealLimit = category !== "Meals & entertainment" || amountValue <= MEAL_LIMIT;
  const needsReceipt = amountValue > RECEIPT_THRESHOLD && receiptName === null;

  function takeFile(file: File | undefined) {
    if (!file) return;
    setReceiptName(file.name);
  }

  return (
    <div className="mx-auto w-full max-w-[1040px]">
      <Link
        href={BUSINESS_EXPENSES_PATH}
        className="inline-flex items-center gap-1.5 text-sm text-[#6d7f74] outline-none hover:text-[#24382f] focus-visible:ring-2 focus-visible:ring-[#1c3a32]/30"
      >
        <ArrowLeft className="size-3.5" strokeWidth={2} aria-hidden />
        Expenses
      </Link>

      <h1 className="mt-3 text-[1.7rem] font-medium tracking-tight text-[#1d2420]">New expense</h1>
      <p className="mt-1 text-sm text-[#7b847e]">
        Add something you paid for. It goes to your approver once you submit it.
      </p>

      <div className="mt-6 grid items-start gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(16rem,0.72fr)]">
        <form
          className="rounded-2xl border border-[#e4e6e1] bg-white px-5 py-5 shadow-[0_1px_2px_rgba(23,32,28,0.04)] sm:px-6"
          onSubmit={(event) => event.preventDefault()}
        >
          <h2 className="text-[0.95rem] font-semibold text-[#1d2420]">Expense details</h2>
          <p className="mt-0.5 text-sm text-[#8b938e]">Everything here is required unless marked optional.</p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Merchant">
              <input
                required
                value={merchant}
                onChange={(event) => setMerchant(event.target.value)}
                className={controlClass}
              />
            </Field>
            <Field label="Date of purchase">
              <div className="relative">
                <div className={`${controlClass} flex items-center pr-9`}>{formatPurchaseDate(purchasedOn)}</div>
                <input
                  required
                  type="date"
                  value={purchasedOn}
                  aria-label="Date of purchase"
                  onChange={(event) => setPurchasedOn(event.target.value)}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-[#8b938e]" aria-hidden />
              </div>
            </Field>
            <Field label="Amount">
              <input
                required
                inputMode="decimal"
                value={`USD ${amount}`}
                onChange={(event) => setAmount(event.target.value.replace(/^USD\s*/, ""))}
                className={controlClass}
              />
            </Field>
            <Field label="Category">
              <Select
                value={category}
                options={CATEGORIES}
                onChange={(value) => setCategory(value as (typeof CATEGORIES)[number])}
              />
            </Field>
            <Field label="Project">
              <Select
                value={project}
                options={PROJECTS}
                onChange={(value) => setProject(value as (typeof PROJECTS)[number])}
              />
            </Field>
            <Field label="Paid with">
              <Select
                value={paidWith}
                options={PAID_WITH}
                onChange={(value) => setPaidWith(value as (typeof PAID_WITH)[number])}
              />
            </Field>
          </div>

          <div className="mt-4">
            <label htmlFor={purposeId} className="text-sm text-[#5f6863]">
              What was it for?
            </label>
            <textarea
              id={purposeId}
              required
              maxLength={PURPOSE_LIMIT}
              rows={4}
              value={purpose}
              autoFocus
              onChange={(event) => setPurpose(event.target.value.slice(0, PURPOSE_LIMIT))}
              className="mt-1.5 w-full resize-none rounded-lg border border-[#2f8f62] bg-white px-3 py-2.5 text-sm text-[#1d2420] shadow-[0_0_0_3px_rgba(47,143,98,0.12)] outline-none"
            />
            <p className="mt-1.5 text-xs text-[#8b938e]">
              {purpose.length} / {PURPOSE_LIMIT} characters
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-[#eef0ec] pt-4">
            <button type="button" className="rounded-lg px-3 py-2 text-sm text-[#3d4a43] hover:bg-[#f4f6f3]">
              Save as draft
            </button>
            <Link
              href={BUSINESS_EXPENSES_PATH}
              className="rounded-lg border border-[#d9ddd8] bg-white px-3.5 py-2 text-sm text-[#24302b] hover:bg-[#f7f8f6]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1c3a32] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#163129]"
            >
              Submit for review
              <ArrowRight className="size-3.5" aria-hidden />
            </button>
          </div>
        </form>

        <div className="space-y-4">
          <section className="rounded-2xl border border-[#e4e6e1] bg-white px-5 py-5 shadow-[0_1px_2px_rgba(23,32,28,0.04)]">
            <h2 className="text-[0.95rem] font-semibold text-[#1d2420]">Receipt</h2>
            <p className="mt-0.5 text-sm text-[#8b938e]">Needed for anything over $75</p>
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                takeFile(event.dataTransfer.files[0]);
              }}
              className={
                dragging
                  ? "mt-4 flex flex-col items-center rounded-xl border border-dashed border-[#2f8f62] bg-[#f4faf6] px-4 py-8 text-center"
                  : "mt-4 flex flex-col items-center rounded-xl border border-dashed border-[#d5dbd6] bg-[#f7f8f6] px-4 py-8 text-center"
              }
            >
              <Upload className="size-5 text-[#7d8b83]" aria-hidden />
              <p className="mt-3 text-sm text-[#3d4a43]">
                {receiptName ?? "Drop a photo or PDF"}
              </p>
              <p className="mt-1 text-xs text-[#8b938e]">JPG, PNG or PDF · up to 10 MB</p>
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#d9ddd8] bg-white px-3 py-1.5 text-sm text-[#24302b] hover:bg-[#f7f8f6]"
              >
                <Paperclip className="size-3.5" aria-hidden />
                Choose file
              </button>
              <input
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png,application/pdf"
                className="sr-only"
                onChange={(event) => takeFile(event.target.files?.[0])}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-[#e4e6e1] bg-white px-5 py-5 shadow-[0_1px_2px_rgba(23,32,28,0.04)]">
            <h2 className="text-[0.95rem] font-semibold text-[#1d2420]">Policy check</h2>
            <p className="mt-0.5 text-sm text-[#8b938e]">Checked as you type</p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#2c3832]">
              {category === "Meals & entertainment" ? (
                <PolicyRow
                  ok={withinMealLimit}
                  label={withinMealLimit ? "Within the $150 meal limit" : "Over the $150 meal limit"}
                />
              ) : null}
              <PolicyRow ok label="Category allowed on this project" />
              <PolicyRow
                ok={!needsReceipt}
                label={needsReceipt ? "Add a receipt: amount is over $75" : "Receipt attached"}
              />
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

const controlClass =
  "h-10 w-full rounded-lg border border-[#e1e4df] bg-white px-3 text-sm text-[#1d2420] outline-none focus:border-[#2f8f62] focus:shadow-[0_0_0_3px_rgba(47,143,98,0.12)]";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm text-[#5f6863]">{label}</span>
      <span className="mt-1.5 block">{children}</span>
    </label>
  );
}

function Select({
  value,
  options,
  onChange,
}: {
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${controlClass} appearance-none pr-9`}
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-[#8b938e]" aria-hidden />
    </div>
  );
}

function PolicyRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className="flex items-start gap-2">
      {ok ? (
        <Check className="mt-0.5 size-4 shrink-0 text-[#1f8a4c]" strokeWidth={2.5} aria-hidden />
      ) : (
        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-[#c4841d]" aria-hidden />
      )}
      <span>{label}</span>
    </li>
  );
}
