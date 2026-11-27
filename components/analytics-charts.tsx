"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, TrendingUp } from "lucide-react";
import { EmptyState } from "@/components/ui";
import { shortWeekLabel } from "@/lib/format";
import type { RoundPerformance, WeeklyActivity } from "@/lib/types";

const tooltipStyle = {
  background: "var(--surface)",
  border: "1px solid var(--line)",
  borderRadius: "10px",
  boxShadow: "var(--shadow-card)",
  color: "var(--ink)",
  fontSize: "11px",
  padding: "8px 10px",
};

export function RoundPerformanceChart({ data }: { data: RoundPerformance[] }) {
  const chartData = data.map((item) => ({
    name: item.label,
    rate: item.rate === null ? 0 : Math.round(item.rate * 100),
    passed: item.passed,
    failed: item.failed,
  }));

  if (chartData.length === 0) {
    return (
      <EmptyState
        icon={<BarChart3 size={18} />}
        title="No decided rounds yet"
        description="Mark rounds as passed or failed and the pass rates will appear here."
      />
    );
  }

  return (
    <div className="h-[270px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 4, right: 20, bottom: 4, left: 4 }}
          barCategoryGap={12}
        >
          <CartesianGrid horizontal={false} stroke="var(--line)" />
          <XAxis
            type="number"
            domain={[0, 100]}
            tickFormatter={(value) => `${value}%`}
            tick={{ fill: "var(--faint)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={112}
            tick={{ fill: "var(--muted)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip cursor={{ fill: "var(--surface-2)" }} contentStyle={tooltipStyle} />
          <Bar
            dataKey="rate"
            name="Pass rate"
            unit="%"
            fill="var(--blue)"
            radius={[0, 6, 6, 0]}
            barSize={13}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ActivityChart({ data }: { data: WeeklyActivity[] }) {
  const chartData = data.map((item) => ({
    name: shortWeekLabel(item.weekStart),
    applications: item.applications,
    interviews: item.interviews,
    interviewRate:
      item.interviewRate === null ? null : Math.round(item.interviewRate * 100),
  }));

  const hasApplications = chartData.some((item) => item.applications > 0);

  if (!hasApplications) {
    return (
      <EmptyState
        icon={<TrendingUp size={18} />}
        title="No activity in the last 12 weeks"
        description="Applications logged here will build the weekly rhythm and interview-rate line."
      />
    );
  }

  return (
    <div className="h-[270px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={chartData}
          margin={{ top: 8, right: 8, bottom: 4, left: -18 }}
        >
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis
            dataKey="name"
            tick={{ fill: "var(--faint)", fontSize: 9 }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            yAxisId="left"
            allowDecimals={false}
            tick={{ fill: "var(--faint)", fontSize: 9 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            domain={[0, 100]}
            tickFormatter={(value) => `${value}%`}
            tick={{ fill: "var(--faint)", fontSize: 9 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar
            yAxisId="left"
            dataKey="applications"
            name="Applications"
            fill="var(--violet)"
            radius={[5, 5, 0, 0]}
            barSize={16}
            opacity={0.8}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="interviewRate"
            name="Interview rate"
            unit="%"
            stroke="var(--blue)"
            strokeWidth={2}
            dot={false}
            connectNulls={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
