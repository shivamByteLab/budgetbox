"use client";
import React, { useMemo } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";
import { Pie, Bar } from "react-chartjs-2";
import { useBudgetStore } from "@/store/useBudgetStore";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

export default function Charts() {

  const budget = useBudgetStore((s) => s.budget);

  const {
    labels,
    amounts,
    spent,
    remaining,
    pieData,
    barData,
    barOptions,
  } = useMemo(() => {
    const items = budget?.items ?? [];

    if (!budget) {
      return {
        labels: [],
        amounts: [],
        spent: 0,
        remaining: 0,
        pieData: { labels: [], datasets: [] },
        barData: { labels: [], datasets: [] },
        barOptions: {},
      };
    }

    const labels = items.map((it) => it.category || "Unnamed");
    const amounts = items.map((it) => Number(it.amount ?? 0));

    const spent = amounts.reduce((a, b) => a + b, 0);
    const remaining = Number(budget.totalIncome ?? 0) - spent;

    const backgroundColors = [
      "rgba(255, 99, 132, 0.6)",
      "rgba(54, 162, 235, 0.6)",
      "rgba(255, 206, 86, 0.6)",
      "rgba(75, 192, 192, 0.6)",
      "rgba(153, 102, 255, 0.6)",
      "rgba(255, 159, 64, 0.6)",
    ];

    const pieData = {
      labels,
      datasets: [
        {
          label: "Spending",
          data: amounts,
          backgroundColor: backgroundColors,
          borderWidth: 1,
        },
      ],
    };

    const barData = {
      labels,
      datasets: [
        {
          label: "Amount Spent (₹)",
          data: amounts,
          backgroundColor: "rgba(54, 162, 235, 0.6)",
        },
      ],
    };

    const barOptions = {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true } },
    };

    return {
      labels,
      amounts,
      spent,
      remaining,
      pieData,
      barData,
      barOptions,
    };
  }, [budget]);

 
  if (!budget) {
    return (
      <div className="p-4 bg-white rounded-lg shadow">
        <div className="animate-pulse">Loading charts…</div>
      </div>
    );
  }

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h3 className="font-medium">Visual Insights</h3>

      <div className="mt-4 grid grid-cols-1 gap-8">
       
        <div className="flex items-center justify-center">
          {amounts.length ? (
            <Pie data={pieData} />
          ) : (
            <div className="text-slate-500 text-sm">Add items to see chart</div>
          )}
        </div>

      
        <div>
          <h4 className="font-semibold mb-2">Category Breakdown</h4>
          {amounts.length ? (
            <Bar data={barData} options={barOptions} />
          ) : (
            <div className="text-slate-500 text-sm">No categories to visualize</div>
          )}
        </div>

       
        <div>
          <div className="text-sm text-slate-600">Total Income</div>
          <div className="text-2xl font-bold">₹{budget.totalIncome.toFixed(0)}</div>

          <div className="text-sm text-slate-600 mt-2">
            Spent: <strong>₹{spent.toFixed(0)}</strong>
          </div>

          <div className="text-sm text-slate-600">
            Remaining: <strong>₹{remaining.toFixed(0)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
