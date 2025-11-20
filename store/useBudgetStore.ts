import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";
import { lf } from "@/libs/localForage";

export type BudgetItem = {
  id: string;
  category: string;
  amount: number;
  note?: string;
};

export type BudgetData = {
  id?: string;
  title: string;
  month: string;
  totalIncome: number;
  items: BudgetItem[];
  lastSyncedAt: string | null;
  lastLocalUpdatedAt: string | null;
  dirty: boolean;
};

type StoreState = {
  budget: BudgetData | null;
  setBudget: (patch: Partial<BudgetData>) => void;

  addItem: (item?: Partial<BudgetItem>) => void;
  updateItem: (id: string, patch: Partial<BudgetItem>) => void;
  removeItem: (id: string) => void;

  loadLocal: () => Promise<void>;
  saveLocal: () => Promise<void>;
  markSynced: (server?: Partial<BudgetData>) => void;
};

const DEFAULT_BUDGET: BudgetData = {
  id: undefined,
  title: "My Budget",
  month: new Date().toISOString(),
  totalIncome: 0,
  items: [],
  lastSyncedAt: null,
  lastLocalUpdatedAt: null,
  dirty: false,
};

export const useBudgetStore = create<StoreState>()(
  devtools((set, get) => ({
    budget: null,

    setBudget: (patch) =>
      set((state) => {
        const next = {
          ...(state.budget ?? DEFAULT_BUDGET),
          ...patch,
          lastLocalUpdatedAt: new Date().toISOString(),
          dirty: true,
        };
        lf.setItem("draft", next);
        return { budget: next };
      }),

    addItem: (item) =>
      set((state) => {
        const prev = state.budget ?? DEFAULT_BUDGET;
        const newItem: BudgetItem = {
          id: item?.id ?? uuidv4(),
          category: item?.category ?? "New",
          amount: Number(item?.amount ?? 0),
          note: item?.note ?? "",
        };

        const next = {
          ...prev,
          items: [...prev.items, newItem],
          lastLocalUpdatedAt: new Date().toISOString(),
          dirty: true,
        };

        lf.setItem("draft", next);
        return { budget: next };
      }),

    updateItem: (id, patch) =>
      set((state) => {
        const prev = state.budget ?? DEFAULT_BUDGET;
        const items = prev.items.map((i) =>
          i.id === id ? { ...i, ...patch, amount: Number(patch.amount ?? i.amount) } : i
        );

        const next = {
          ...prev,
          items,
          lastLocalUpdatedAt: new Date().toISOString(),
          dirty: true,
        };

        lf.setItem("draft", next);
        return { budget: next };
      }),

    removeItem: (id) =>
      set((state) => {
        const prev = state.budget ?? DEFAULT_BUDGET;
        const items = prev.items.filter((i) => i.id !== id);

        const next = {
          ...prev,
          items,
          lastLocalUpdatedAt: new Date().toISOString(),
          dirty: true,
        };

        lf.setItem("draft", next);
        return { budget: next };
      }),

    loadLocal: async () => {
      const local = await lf.getItem<BudgetData>("draft");
      if (local) {
        set({ budget: local });
      } else {
        set({ budget: DEFAULT_BUDGET });
      }
    },

    saveLocal: async () => {
      const budget = get().budget;
      if (budget) lf.setItem("draft", budget);
    },

    markSynced: (server) =>
      set((state) => {
        if (!state.budget) return { budget: null };

        const next = {
          ...state.budget,
          ...server,
          lastSyncedAt: new Date().toISOString(),
          dirty: false,
        };

        lf.setItem("draft", next);
        return { budget: next };
      }),
  }))
);
