"use client";
import { useEffect } from "react";
import BudgetEditor from "../components/BudgetEditor";
import Charts from "../components/Charts";
import SummaryPanel from "../components/SummaryPanel";
import { useBudgetStore } from "../store/useBudgetStore";

export default function Page() {
  const { setBudget } = useBudgetStore();

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/user/init");
        const json = await res.json();
        if (json?.budget) {
          setBudget({
            id: json.budget.id,
            title: json.budget.name ?? "My Budget",
            month: new Date().toISOString(),
            totalIncome: Number(json.budget.totalIncome ?? 0),
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            items: json.budget.items?.map((it: any) => ({
              id: it.id,
              category: it.category,
              amount: Number(it.amount ?? 0),
              note: it.note ?? "",
            })) ?? [],
            lastSyncedAt: json.budget.updatedAt,
            // mark dirty = false by not calling setBudget again; store persists as dirty = true only when fields change
          });
        }
      } catch (e) {
        // ignore offline
      }
    })();
  }, [setBudget]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="md:col-span-2">
        <BudgetEditor />
        <div className="mt-4">
          <Charts />
        </div>
      </div>
      <div>
        <SummaryPanel />
      </div>
    </div>
  );
}
