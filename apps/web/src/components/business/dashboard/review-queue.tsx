"use client";

import { Calendar, Download, ListFilter, Search, Tag } from "lucide-react";
import { useMemo, useState } from "react";

type ExpenseStatus = "Pending" | "Returned" | "Approved";

type ExpenseRow = {
  id: string;
  initials: string;
  name: string;
  merchant: string;
  detail: string;
  date: string;
  amount: string;
  status: ExpenseStatus;
};

const ROWS: readonly ExpenseRow[] = [
  {
    id: "EXP-1042",
    initials: "AT",
    name: "Ana Torres",
    merchant: "Tierra Café Roasters",
    detail: "Meals · Product offsite",
    date: "Dec 3, 2026",
    amount: "$86.40",
    status: "Pending",
  },
  {
    id: "EXP-1041",
    initials: "DK",
    name: "Daniel Kim",
    merchant: "Figma",
    detail: "Software · Design tools",
    date: "Dec 2, 2026",
    amount: "$180.00",
    status: "Pending",
  },
  {
    id: "EXP-1039",
    initials: "LS",
    name: "Lucía Solano",
    merchant: "Copa Airlines",
    detail: "Travel · Client visit",
    date: "Dec 1, 2026",
    amount: "$642.10",
    status: "Pending",
  },
  {
    id: "EXP-1035",
    initials: "DK",
    name: "Daniel Kim",
    merchant: "Amazon Web Services",
    detail: "Software · Infrastructure",
    date: "Nov 26, 2026",
    amount: "$1,277.50",
    status: "Pending",
  },
  {
    id: "EXP-1038",
    initials: "AT",
    name: "Ana Torres",
    merchant: "Uber",
    detail: "Travel · Product offsite",
    date: "Nov 28, 2026",
    amount: "$38.20",
    status: "Returned",
  },
  {
    id: "EXP-1036",
    initials: "JM",
    name: "Jorge Méndez",
    merchant: "Lumen Office Supply",
    detail: "Equipment · Studio",
    date: "Nov 27, 2026",
    amount: "$412.80",
    status: "Approved",
  },
];

const STATUS_STYLE: Record<ExpenseStatus, string> = {
  Pending: "bg-[#f4ecd8] text-[#8a6730]",
  Returned: "bg-[#f8e6e3] text-[#a24b45]",
  Approved: "bg-[#e5f2e6] text-[#2f7a46]",
};

export function ReviewQueue() {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLocaleLowerCase("en");
  const rows = useMemo(
    () =>
      ROWS.filter((row) => {
        if (needle.length === 0) return true;
        return [row.id, row.name, row.merchant].join(" ").toLocaleLowerCase("en").includes(needle);
      }),
    [needle],
  );

  function exportCsv() {
    const header = ["ID", "Submitted by", "Merchant", "Detail", "Date", "Amount", "Status"];
    const lines = ROWS.map((row) =>
      [row.id, row.name, row.merchant, row.detail, row.date, row.amount, row.status]
        .map((value) => `"${value.replaceAll('"', '""')}"`)
        .join(","),
    );
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "review-queue.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto w-full max-w-[1080px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[1.7rem] font-medium tracking-tight text-[#1d2420]">Review queue</h1>
          <p className="mt-1 text-sm text-[#7b847e]">Approve or return expenses your team submitted.</p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#e1e4df] bg-white px-3 py-2 text-sm text-[#24302b] hover:bg-[#f7f8f6]"
        >
          <Download className="size-3.5" aria-hidden />
          Export CSV
        </button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Stat label="Waiting for review" value="4" note="$2,186.00 in total" />
        <Stat label="Returned today" value="1" note="Missing itemized receipt" />
        <Stat label="Approved this month" value="26" note="$9,812.40 approved" />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <label className="relative block min-w-[16rem] flex-1 sm:max-w-sm">
          <span className="sr-only">Search merchant, person or ID</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8b938e]" aria-hidden />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search merchant, person or ID"
            className="h-10 w-full rounded-lg border border-[#e1e4df] bg-white pr-3 pl-9 text-sm text-[#1d2420] outline-none placeholder:text-[#8b938e] focus:border-[#2f8f62]"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <Filter icon={<ListFilter className="size-3.5" aria-hidden />} label="Status: Pending" />
          <Filter icon={<Tag className="size-3.5" aria-hidden />} label="Category: All" />
          <Filter icon={<Calendar className="size-3.5" aria-hidden />} label="Last 30 days" />
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-[#e4e6e1] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead className="bg-[#f6f7f4] text-[0.68rem] tracking-[0.08em] text-[#8b938e] uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Submitted by</th>
                <th className="px-4 py-3 font-medium">Merchant</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 text-right font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3">
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-[#eef0ec]">
                  <td className="px-4 py-3.5 text-[#5f6863]">{row.id}</td>
                  <td className="px-4 py-3.5">
                    <span className="flex items-center gap-2.5">
                      <span className="flex size-7 items-center justify-center rounded-full bg-[#6e8f7c] text-[0.65rem] font-medium text-white">
                        {row.initials}
                      </span>
                      {row.name}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="block font-medium text-[#1d2420]">{row.merchant}</span>
                    <span className="text-xs text-[#8b938e]">{row.detail}</span>
                  </td>
                  <td className="px-4 py-3.5 text-[#5f6863]">{row.date}</td>
                  <td className="px-4 py-3.5 text-right font-medium text-[#1d2420]">{row.amount}</td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs ${STATUS_STYLE[row.status]}`}>
                      <span className="size-1.5 rounded-full bg-current" aria-hidden />
                      {row.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      className={
                        row.status === "Pending"
                          ? "rounded-lg border border-[#e1e4df] bg-white px-3 py-1.5 text-sm text-[#24302b] hover:bg-[#f7f8f6]"
                          : "px-3 py-1.5 text-sm text-[#5f6863] hover:text-[#1d2420]"
                      }
                    >
                      {row.status === "Pending" ? "Review" : "View"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eef0ec] px-4 py-3">
          <p className="text-sm text-[#8b938e]">
            Showing {rows.length} of 31 expenses · Example data
          </p>
          <div className="flex gap-2">
            <button type="button" className="rounded-lg border border-[#e1e4df] bg-white px-3 py-1.5 text-sm text-[#24302b]">
              Previous
            </button>
            <button type="button" className="rounded-lg border border-[#e1e4df] bg-white px-3 py-1.5 text-sm text-[#24302b]">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <section className="rounded-2xl border border-[#e4e6e1] bg-white px-4 py-4">
      <h2 className="text-sm text-[#5f6863]">{label}</h2>
      <p className="mt-2 text-3xl font-medium tracking-tight text-[#1d2420]">{value}</p>
      <p className="mt-1 text-sm text-[#8b938e]">{note}</p>
    </section>
  );
}

function Filter({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#e1e4df] bg-white px-3 text-sm text-[#24302b]">
      {icon}
      {label}
    </span>
  );
}
