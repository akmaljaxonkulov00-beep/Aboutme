"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface AnalyticsChartProps {
  data: Array<{ date: string; views: number; unique: number }>;
}

export function AnalyticsChart({ data }: AnalyticsChartProps) {
  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#c9a24b" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#c9a24b" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="whiteFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f5f2eb" stopOpacity={0.18} />
              <stop offset="95%" stopColor="#f5f2eb" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
          <XAxis dataKey="date" stroke="#7f7b72" fontSize={11} tickLine={false} />
          <YAxis stroke="#7f7b72" fontSize={11} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#111115",
              border: "1px solid rgba(201,162,75,0.35)",
              borderRadius: "12px",
              color: "#f5f2eb",
              fontSize: "12px",
            }}
          />
          <Area
            type="monotone"
            dataKey="views"
            name="Ko‘rishlar"
            stroke="#c9a24b"
            strokeWidth={2}
            fill="url(#goldFill)"
          />
          <Area
            type="monotone"
            dataKey="unique"
            name="Noyob tashrifchilar"
            stroke="#d8d3c8"
            strokeWidth={1.5}
            fill="url(#whiteFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
