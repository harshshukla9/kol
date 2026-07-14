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

interface PnlChartProps {
  data: { date: string; realizedPnlUsd: number }[];
}

export function PnlChart({ data }: PnlChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-rh-olive/20 bg-rh-card text-rh-muted">
        No PnL history yet
      </div>
    );
  }

  return (
    <div className="h-64 rounded-2xl border border-rh-olive/20 bg-rh-card p-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#7B910F20" />
          <XAxis
            dataKey="date"
            tick={{ fill: "#7B910F", fontSize: 11 }}
            tickFormatter={(v: string) => v.slice(5)}
          />
          <YAxis tick={{ fill: "#7B910F", fontSize: 11 }} tickFormatter={(v: number) => `$${v}`} />
          <Tooltip
            contentStyle={{
              background: "#1C180C",
              border: "1px solid #7B910F40",
              borderRadius: "12px",
              color: "#CCFF00",
            }}
            formatter={(value) => [formatUsd(Number(value ?? 0)), "Realized PnL"]}
          />
          <Line
            type="monotone"
            dataKey="realizedPnlUsd"
            stroke="#CCFF00"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
