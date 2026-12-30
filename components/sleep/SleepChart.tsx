"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDayMonth } from "@/lib/dates";

export interface SleepChartPoint {
  day: number;
  date: string;
  hours: number;
  bedtime: string;
  wakeTime: string;
}

function SleepTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: SleepChartPoint }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div
      dir="rtl"
      className="rounded-lg border border-line bg-surface px-3 py-2.5 text-[11.5px] shadow-none"
    >
      <p className="font-medium text-ink">
        اليوم {point.day}{" "}
        <span className="font-normal text-muted">· {formatDayMonth(point.date)}</span>
      </p>
      <p className="mt-1.5 flex items-center gap-1.5 text-muted">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
        <span className="tabular-nums">{point.hours.toFixed(1)} ساعة</span>
      </p>
      <p className="mt-1.5 text-[11px] leading-5 text-muted">
        نوم <span dir="ltr" className="tabular-nums text-ink">{point.bedtime}</span>
        <span className="mx-1.5 text-faint">·</span>
        استيقاظ <span dir="ltr" className="tabular-nums text-ink">{point.wakeTime}</span>
      </p>
    </div>
  );
}

export function SleepChart({ points }: { points: SleepChartPoint[] }) {
  const hours = points.map((point) => point.hours);
  const lowest = Math.min(7.5, ...hours);
  const highest = Math.max(8, ...hours);
  const yMin = Math.max(0, Math.floor(lowest - 1));
  const yMax = Math.ceil(highest + 0.7);
  const yTicks = [yMin, Math.round(((yMin + yMax) / 2) * 10) / 10, yMax];

  const firstDay = points[0]?.day ?? 1;
  const lastDay = points[points.length - 1]?.day ?? 31;
  const xTicks = Array.from(new Set([firstDay, 5, 10, 15, 20, 25, lastDay]))
    .filter((day) => day >= firstDay && day <= lastDay)
    .sort((a, b) => a - b);

  return (
    <div dir="ltr" className="h-[300px] w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 24, right: 14, bottom: 4, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="2 4" />
          <XAxis
            dataKey="day"
            type="number"
            domain={[firstDay, lastDay]}
            ticks={xTicks}
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            tick={{ fill: "var(--muted)", fontSize: 11 }}
          />
          <YAxis
            width={34}
            domain={[yMin, yMax]}
            ticks={yTicks}
            tickLine={false}
            axisLine={false}
            tickMargin={4}
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            tickFormatter={(value: number) => `${value}`}
          />
          <ReferenceLine
            y={7.5}
            stroke="var(--warn)"
            strokeWidth={1}
            strokeDasharray="4 4"
            label={{
              value: "7.5 ساعات",
              position: "insideTopLeft",
              fill: "var(--muted)",
              fontSize: 10,
            }}
          />
          <Tooltip
            content={<SleepTooltip />}
            cursor={{ stroke: "var(--line-strong)", strokeWidth: 1, strokeDasharray: "3 3" }}
            wrapperStyle={{ outline: "none" }}
          />
          <Line
            type="monotone"
            dataKey="hours"
            stroke="var(--accent)"
            strokeWidth={1.5}
            dot={
              points.length === 1
                ? { r: 3, fill: "var(--accent)", strokeWidth: 0 }
                : false
            }
            activeDot={{
              r: 4,
              fill: "var(--accent)",
              stroke: "var(--surface)",
              strokeWidth: 2,
            }}
            isAnimationActive
            animationDuration={500}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
