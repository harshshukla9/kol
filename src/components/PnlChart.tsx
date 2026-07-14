"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatUsd } from "@/lib/utils";
import { ChartLine } from "lucide-react";

interface PnlChartProps {
  data: { date: string; realizedPnlUsd: number }[];
}

export function PnlChart({ data }: PnlChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-52 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-hl-border bg-white text-rh-muted sm:h-64">
        <ChartLine className="h-8 w-8 text-neutral-300" />
        <p className="text-sm">No PnL history yet</p>
      </div>
    );
  }

  return (
    <div className="h-52 rounded-2xl border border-hl-border bg-white p-2 sm:h-64 sm:p-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="date"
            tick={{ fill: "#6b7280", fontSize: 10 }}
            tickFormatter={(v: string) => v.slice(5)}
            minTickGap={28}
          />
          <YAxis
            tick={{ fill: "#6b7280", fontSize: 10 }}
            tickFormatter={(v: number) => `$${v}`}
            width={48}
          />
          <Tooltip
            contentStyle={{
              background: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              color: "#111111",
              fontSize: 12,
              boxShadow: "0 8px 24px -12px rgba(0,0,0,0.2)",
            }}
            formatter={(value) => [formatUsd(Number(value ?? 0)), "Realized PnL"]}
          />
          <Line
            type="monotone"
            dataKey="realizedPnlUsd"
            stroke="#03f748"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 4, fill: "#03f748" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
