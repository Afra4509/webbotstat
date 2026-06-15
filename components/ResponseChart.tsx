"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import type { ResponseHistoryPoint } from "@/lib/types";

interface ResponseChartProps {
  history: ResponseHistoryPoint[];
  siteColor?: string;
  height?: number;
}

function formatTime(iso: string) {
  const date = new Date(iso);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const val = payload[0]?.value;
    return (
      <div
        style={{
          background: "var(--bg-overlay)",
          border: "1px solid var(--border-default)",
          borderRadius: "10px",
          padding: "10px 14px",
          fontSize: "0.8125rem",
          pointerEvents: "none",
        }}
      >
        <div style={{ color: "var(--text-muted)", marginBottom: 4 }}>{label}</div>
        <div style={{ color: "#a5b4fc", fontWeight: 600 }}>
          {val != null ? `${val} ms` : "Offline"}
        </div>
      </div>
    );
  }
  return null;
};

export function ResponseChart({
  history,
  siteColor = "#6366f1",
  height = 160,
}: ResponseChartProps) {
  // Replace null latencies with undefined so Recharts handles them gracefully,
  // and coerce to a number type the chart expects.
  const data = history.map((p) => ({
    time: formatTime(p.time),
    // Use undefined instead of null — Recharts with connectNulls=true will
    // interpolate across these gaps, eliminating broken segments.
    latency: p.latency ?? undefined,
  }));

  // Collect only real (non-null) latency values for domain calculation
  const validLatencies = history
    .map((p) => p.latency)
    .filter((l): l is number => l !== null && l !== undefined);

  // Safe fallback when there are no valid data points yet
  const maxVal = validLatencies.length > 0 ? Math.max(...validLatencies) : 300;
  const minVal = validLatencies.length > 0 ? Math.min(...validLatencies) : 0;

  // Give plenty of headroom:
  // - Floor at 60% of min so the line never sticks to the bottom
  // - Ceiling at 180% of max so the stroke is NEVER clipped at the top
  const yMin = Math.max(0, Math.floor(minVal * 0.6));
  const yMax = Math.ceil(maxVal * 1.8);

  const gradId = `grad-${siteColor.replace("#", "")}`;

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          // top margin gives the stroke line room above the highest plotted point.
          // This is the primary defence against top-clipping.
          margin={{ top: 30, right: 16, left: -10, bottom: 0 }}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={siteColor} stopOpacity={0.4} />
              <stop offset="95%" stopColor={siteColor} stopOpacity={0.02} />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.05)"
            vertical={false}
          />

          <XAxis
            dataKey="time"
            tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />

          <YAxis
            domain={[yMin, yMax]}
            tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) => `${v}`}
            width={38}
          />

          <Tooltip content={<CustomTooltip />} />

          <Area
            type="monotone"
            dataKey="latency"
            stroke={siteColor}
            strokeWidth={2}
            fill={`url(#${gradId})`}
            dot={false}
            activeDot={{ r: 4, fill: siteColor, strokeWidth: 0 }}
            // connectNulls=true: draw through offline periods instead of
            // breaking the line — eliminates the "hilang-hilang" gaps
            connectNulls={true}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
