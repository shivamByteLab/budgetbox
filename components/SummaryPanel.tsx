"use client";
import React, { useMemo } from "react";
import { useBudgetStore } from "@/store/useBudgetStore";

export default function SummaryPanel() {

  const budget = useBudgetStore((s) => s.budget);

  const { totalSpent, remaining, biggestCategory } = useMemo(() => {
    if (!budget) return { totalSpent: 0, remaining: 0, biggestCategory: null as null | { category: string; amount: number } };

    const items = (budget.items ?? []).slice();
    const totalSpent = items.reduce((acc, it) => acc + Number(it.amount ?? 0), 0);
    const remaining = Number(budget.totalIncome ?? 0) - totalSpent;

    // aggregate by category
    const byCategory = items.reduce<Record<string, number>>((acc, it) => {
      const cat = it.category || "Other";
      acc[cat] = (acc[cat] || 0) + Number(it.amount ?? 0);
      return acc;
    }, {});

    let biggestCategory: { category: string; amount: number } | null = null;
    for (const k of Object.keys(byCategory)) {
      const a = byCategory[k];
      if (!biggestCategory || a > biggestCategory.amount) biggestCategory = { category: k, amount: a };
    }

    return { totalSpent, remaining, biggestCategory };
  }, [budget]);

  if (!budget) {
    return <div className="p-4 bg-white rounded-lg shadow">Loading summary…</div>;
  }

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h4 className="text-lg font-semibold mb-3">Summary</h4>

      <div className="space-y-3 text-sm text-slate-700">
        <div>
          <div className="text-xs text-slate-500">Total Income</div>
          <div className="text-xl font-bold">₹{Number(budget.totalIncome ?? 0).toFixed(0)}</div>
        </div>

        <div>
          <div className="text-xs text-slate-500">Total Spent</div>
          <div className="text-lg font-medium">₹{totalSpent.toFixed(0)}</div>
        </div>

        <div>
          <div className="text-xs text-slate-500">Remaining</div>
          <div className="text-lg font-medium">₹{remaining.toFixed(0)}</div>
        </div>

        <div>
          <div className="text-xs text-slate-500">Biggest Category</div>
          <div className="text-base font-medium">
            {biggestCategory ? `${biggestCategory.category} — ₹${biggestCategory.amount.toFixed(0)}` : "—"}
          </div>
        </div>
      </div>

      <hr className="my-3" />

      <div className="text-sm text-slate-600">
        <strong>Quick tips</strong>
        <ul className="mt-2 list-disc ml-5">
          {remaining < 0 && <li>You&apos;re overspending — consider reducing expenses.</li>}
          {remaining >= 0 && remaining < Number(budget.totalIncome ?? 0) * 0.1 && (
            <li>Savings are low — consider increasing income or cutting small expenses.</li>
          )}
          {remaining >= Number(budget.totalIncome ?? 0) * 0.1 && <li>Nice — healthy buffer available.</li>}
        </ul>
      </div>
    </div>
  );
}
