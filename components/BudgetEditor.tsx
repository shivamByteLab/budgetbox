"use client";
import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useBudgetStore } from "@/store/useBudgetStore";

type SyncStatus = "idle" | "syncing" | "synced" | "error" | "offline";

export default function BudgetEditor() {
  const setBudget = useBudgetStore((s) => s.setBudget);
  const addItem = useBudgetStore((s) => s.addItem);
  const updateItem = useBudgetStore((s) => s.updateItem);
  const removeItem = useBudgetStore((s) => s.removeItem);
  const loadLocal = useBudgetStore((s) => s.loadLocal);
  const markSynced = useBudgetStore((s) => s.markSynced);
  const budget = useBudgetStore((s) => s.budget);

  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const mountedRef = useRef(true);
  const syncingRef = useRef(false);
  const pauseSyncRef = useRef(false);
  const typingTimeout = useRef<NodeJS.Timeout | null>(null);

  function pauseSyncDuringEdit() {
    pauseSyncRef.current = true;
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      pauseSyncRef.current = false;
    }, 3200);
  }

  useEffect(() => {
    loadLocal();
    return () => {
      mountedRef.current = false;
    };
  }, [loadLocal]);

  const totalSpent = useMemo(() => {
    if (!budget) return 0;
    return budget.items.reduce((acc, it) => acc + Number(it.amount ?? 0), 0);
  }, [budget]);

  const remaining = useMemo(() => {
    if (!budget) return 0;
    return Number(budget.totalIncome ?? 0) - totalSpent;
  }, [budget, totalSpent]);

  const trySyncOnce = useCallback(async (opts?: { force?: boolean }) => {
    const state = useBudgetStore.getState();
    const latest = state.budget;
    if (!latest) {
      setSyncStatus("idle");
      return;
    }
    if (!latest.dirty && !opts?.force) {
      setSyncStatus("idle");
      return;
    }
    if (!navigator.onLine) {
      setSyncStatus("offline");
      return;
    }
    if (syncingRef.current) return;
    if (pauseSyncRef.current) return;

    syncingRef.current = true;
    setSyncStatus("syncing");
    setError(null);

    try {
      const res = await fetch("/api/budget", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ budget: latest }),
      });

      const json = await res.json();
      if (json?.success) {
        markSynced(json.data);
        setSyncStatus("synced");
      } else {
        setSyncStatus("error");
        setError(json?.error ?? "Sync failed");
      }
    } catch (err: any) {
      setSyncStatus("error");
      setError(err?.message ?? "Network error");
    } finally {
      syncingRef.current = false;
    }
  }, [markSynced]);

  useEffect(() => {
    trySyncOnce({ force: false });

    const id = setInterval(() => {
      trySyncOnce();
    }, 20000);

    function onOnline() {
      trySyncOnce({ force: true });
    }

    function onBeforeUnload() {
      const latest = useBudgetStore.getState().budget;
      if (latest && latest.dirty) {
        try {
          navigator.sendBeacon("/api/budget", JSON.stringify({ budget: latest }));
        } catch {}
      }
    }

    window.addEventListener("online", onOnline);
    window.addEventListener("beforeunload", onBeforeUnload);

    return () => {
      clearInterval(id);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("beforeunload", onBeforeunload);
    };
  }, [trySyncOnce]);

  const manualSync = useCallback(async () => {
    await trySyncOnce({ force: true });
  }, [trySyncOnce]);

  const onChangeTitle = (value: string) => {
    pauseSyncDuringEdit();
    setBudget({ title: value });
  };

  const onChangeIncome = (value: string) => {
    pauseSyncDuringEdit();
    const parsed = Number(value);
    setBudget({ totalIncome: Number.isNaN(parsed) ? 0 : parsed });
  };

  if (!budget) {
    return (
      <div className="p-6 bg-white rounded-lg shadow">
        <div className="animate-pulse">
          <div className="h-6 w-3/4 bg-slate-100 rounded mb-4"></div>
          <div className="h-4 w-1/2 bg-slate-100 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <input
            className="text-xl font-semibold border-none focus:outline-none w-full"
            value={budget.title}
            onChange={(e) => onChangeTitle(e.target.value)}
            placeholder="Budget title"
          />
          <div className="text-sm text-slate-500 mt-1">
            {new Date(budget.month).toLocaleString(undefined, { month: "long", year: "numeric" })}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-slate-500">Status</div>
            <div className="text-sm font-medium">
              {syncStatus === "idle" && <span className="text-slate-600">Idle</span>}
              {syncStatus === "syncing" && <span className="text-indigo-600">Syncing…</span>}
              {syncStatus === "synced" && <span className="text-green-600">Synced</span>}
              {syncStatus === "offline" && <span className="text-red-600">Offline</span>}
              {syncStatus === "error" && <span className="text-amber-700">Error</span>}
            </div>
            {budget.lastSyncedAt && (
              <div className="text-xs text-slate-400">
                Last sync: {new Date(budget.lastSyncedAt).toLocaleString()}
              </div>
            )}
          </div>

          <button
            onClick={manualSync}
            className="px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-60"
            disabled={syncStatus === "syncing"}
          >
            Sync
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-3">
        <label className="text-sm text-slate-600">Total Income</label>
        <input
          inputMode="numeric"
          value={String(budget.totalIncome)}
          onChange={(e) => onChangeIncome(e.target.value)}
          className="p-2 border rounded"
        />
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium">Expenses</h3>
          <button
            onClick={() => {
              pauseSyncDuringEdit();
              addItem();
            }}
            className="text-sm px-3 py-1 bg-slate-100 rounded hover:bg-slate-200"
          >
            + Add
          </button>
        </div>

        <div className="space-y-3">
          {budget.items.map((it) => (
            <div key={it.id} className="grid grid-cols-12 gap-2 items-center">
              <input
                className="col-span-5 p-2 border rounded"
                value={it.category}
                onChange={(e) => {
                  pauseSyncDuringEdit();
                  updateItem(it.id, { category: e.target.value });
                }}
              />
              <input
                className="col-span-4 p-2 border rounded"
                value={String(it.amount)}
                onChange={(e) => {
                  pauseSyncDuringEdit();
                  const num = e.target.value === "" ? 0 : Number(e.target.value);
                  updateItem(it.id, { amount: Number.isNaN(num) ? 0 : num });
                }}
                inputMode="numeric"
              />
              <input
                className="col-span-2 p-2 border rounded"
                value={it.note ?? ""}
                onChange={(e) => {
                  pauseSyncDuringEdit();
                  updateItem(it.id, { note: e.target.value });
                }}
                placeholder="Note"
              />
              <button
                onClick={() => {
                  pauseSyncDuringEdit();
                  removeItem(it.id);
                }}
                className="col-span-1 px-2 py-1 bg-red-50 text-red-700 rounded"
              >
                Del
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <div className="text-sm text-slate-600">
          Spent: <strong>₹{totalSpent.toFixed(0)}</strong> • Remaining:{" "}
          <strong>₹{remaining.toFixed(0)}</strong>
        </div>
        <div className="text-md text-red-500">{error ? `Last error: ${error}` : ""}</div>
      </div>
    </div>
  );
}
