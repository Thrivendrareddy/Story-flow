"use client";

import { useMemo } from "react";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";

import { useTheme } from "@/components/theme-provider";
import type { AnalyticsOverview } from "@/lib/types";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler);

export function AnalyticsCharts({ analytics }: { analytics: AnalyticsOverview }) {
  const { theme, mounted } = useTheme();
  const isDark = mounted && theme === "dark";

  const palette = useMemo(
    () => ({
      textPrimary: isDark ? "#e5f0f7" : "#2f5c7d",
      textMuted: isDark ? "#9dbed6" : "#5f7990",
      grid: isDark ? "rgba(157,190,214,0.12)" : "rgba(47, 92, 125, 0.08)",
      tooltip: isDark ? "rgba(10, 18, 29, 0.96)" : "rgba(27, 52, 69, 0.94)",
      tooltipBorder: isDark ? "rgba(157,190,214,0.2)" : "rgba(184,220,245,0.28)",
      dailyLine: isDark ? "#8fc3e4" : "#2f5c7d",
      dailyFill: isDark ? "rgba(110,167,206,0.18)" : "rgba(110,167,206,0.25)",
      weeklyFill: isDark ? "rgba(138,168,129,0.72)" : "rgba(121,145,115,0.75)",
      monthlyLine: isDark ? "#f1c38a" : "#b57744",
      monthlyFill: isDark ? "rgba(236,184,118,0.2)" : "rgba(236,184,118,0.3)",
    }),
    [isDark],
  );

  const dailyData = useMemo(
    () => ({
      labels: analytics.daily_activity.map((point) => point.label),
      datasets: [
        {
          label: "Daily Reads",
          data: analytics.daily_activity.map((point) => point.value),
          borderColor: palette.dailyLine,
          backgroundColor: palette.dailyFill,
          fill: true,
          tension: 0.35,
        },
      ],
    }),
    [analytics.daily_activity, palette.dailyFill, palette.dailyLine],
  );

  const weeklyData = useMemo(
    () => ({
      labels: analytics.weekly_activity.map((point) => point.label),
      datasets: [
        {
          label: "Weekly Progress",
          data: analytics.weekly_activity.map((point) => point.value),
          backgroundColor: palette.weeklyFill,
          borderRadius: 10,
        },
      ],
    }),
    [analytics.weekly_activity, palette.weeklyFill],
  );

  const monthlyData = useMemo(
    () => ({
      labels: analytics.monthly_activity.map((point) => point.label),
      datasets: [
        {
          label: "Monthly Consistency",
          data: analytics.monthly_activity.map((point) => point.value),
          borderColor: palette.monthlyLine,
          backgroundColor: palette.monthlyFill,
          fill: true,
          tension: 0.2,
        },
      ],
    }),
    [analytics.monthly_activity, palette.monthlyFill, palette.monthlyLine],
  );

  const sharedLineOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          labels: {
            color: palette.textPrimary,
            usePointStyle: true,
            boxWidth: 8,
          },
        },
        tooltip: {
          backgroundColor: palette.tooltip,
          titleColor: "#ffffff",
          bodyColor: "#ecf6fb",
          borderColor: palette.tooltipBorder,
          borderWidth: 1,
          padding: 12,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: palette.grid,
          },
          ticks: {
            color: palette.textPrimary,
            precision: 0,
          },
        },
        x: {
          grid: {
            display: false,
          },
          ticks: {
            color: palette.textMuted,
          },
        },
      },
    }),
    [palette.grid, palette.textMuted, palette.textPrimary, palette.tooltip, palette.tooltipBorder],
  );

  const chartThemeKey = mounted ? theme : "light";

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="panel-shell rounded-[2rem] p-5">
        <div className="mb-4">
          <p className="text-xs uppercase tracking-[0.18em] text-skyglass-700/56">Reading cadence</p>
          <h3 className="mt-2 font-serif text-2xl text-skyglass-700">Daily Reading Activity</h3>
        </div>
        <div className="h-[260px]">
          <Line key={`daily-${chartThemeKey}`} data={dailyData} options={sharedLineOptions} />
        </div>
      </div>

      <div className="panel-shell rounded-[2rem] p-5">
        <div className="mb-4">
          <p className="text-xs uppercase tracking-[0.18em] text-skyglass-700/56">Habit momentum</p>
          <h3 className="mt-2 font-serif text-2xl text-skyglass-700">Weekly Progress</h3>
        </div>
        <div className="h-[260px]">
          <Bar
            key={`weekly-${chartThemeKey}`}
            data={weeklyData}
            options={{
              ...sharedLineOptions,
              plugins: {
                ...sharedLineOptions.plugins,
                legend: { display: false },
              },
            }}
          />
        </div>
      </div>

      <div className="panel-shell rounded-[2rem] p-5 lg:col-span-2">
        <div className="mb-4">
          <p className="text-xs uppercase tracking-[0.18em] text-skyglass-700/56">Long-view pattern</p>
          <h3 className="mt-2 font-serif text-2xl text-skyglass-700">Monthly Learning Consistency</h3>
        </div>
        <div className="h-[280px]">
          <Line key={`monthly-${chartThemeKey}`} data={monthlyData} options={sharedLineOptions} />
        </div>
      </div>
    </div>
  );
}
