"use client";

import { useMemo, useState } from "react";
import type { WeeklyCashflowPoint } from "@/types/finance";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";
import { cn } from "@/lib/cn";
import {
  Panel,
  PanelHeader,
  PanelSubtitle,
  PanelTitle,
} from "@/components/ui/card";

type ChartMode = "trend" | "bars";

export interface WeeklyCashflowCardProps {
  data: readonly WeeklyCashflowPoint[];
  className?: string;
}

const CHART_WIDTH = 560;
const CHART_HEIGHT = 216;
const PAD_LEFT = 68;
const PAD_RIGHT = 24;
const PAD_TOP = 18;
const PAD_BOTTOM = 30;
const PLOT_WIDTH = CHART_WIDTH - PAD_LEFT - PAD_RIGHT;
const PLOT_HEIGHT = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;

function buildSmoothPath(points: ReadonlyArray<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cpX = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cpX} ${p0.y.toFixed(1)}, ${cpX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

function buildAreaPath(
  points: ReadonlyArray<{ x: number; y: number }>,
  baselineY: number
): string {
  if (points.length === 0) return "";
  const line = buildSmoothPath(points);
  const last = points[points.length - 1];
  const first = points[0];
  return `${line} L ${last.x.toFixed(1)} ${baselineY.toFixed(1)} L ${first.x.toFixed(1)} ${baselineY.toFixed(1)} Z`;
}

function getNiceCeiling(maxVal: number): number {
  if (maxVal <= 0) return 1_000_000;
  const magnitude = Math.pow(10, Math.floor(Math.log10(maxVal)));
  const normalized = maxVal / magnitude;
  const step =
    normalized <= 1.2
      ? 1.2
      : normalized <= 2
        ? 2
        : normalized <= 4
          ? 4
          : normalized <= 6
            ? 6
            : normalized <= 8
              ? 8
              : 10;
  return step * magnitude;
}

export function WeeklyCashflowCard({
  data,
  className,
}: WeeklyCashflowCardProps) {
  const [mode, setMode] = useState<ChartMode>("trend");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const hasActivity = data.some(
    (point) => point.income > 0 || point.expenses > 0
  );

  const chartModel = useMemo(() => {
    let rawMax = 0;
    for (const point of data) {
      if (point.income > rawMax) rawMax = point.income;
      if (point.expenses > rawMax) rawMax = point.expenses;
    }
    const ceiling = getNiceCeiling(rawMax);
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
      ratio,
      value: Math.round(ceiling * ratio),
      y: PAD_TOP + PLOT_HEIGHT * (1 - ratio),
    }));

    const count = Math.max(1, data.length);
    const stepX = count > 1 ? PLOT_WIDTH / (count - 1) : 0;

    const incomePts = data.map((point, index) => ({
      x: PAD_LEFT + (count > 1 ? index * stepX : PLOT_WIDTH / 2),
      y: PAD_TOP + PLOT_HEIGHT * (1 - point.income / ceiling),
    }));
    const expensePts = data.map((point, index) => ({
      x: PAD_LEFT + (count > 1 ? index * stepX : PLOT_WIDTH / 2),
      y: PAD_TOP + PLOT_HEIGHT * (1 - point.expenses / ceiling),
    }));

    return {
      ceiling,
      ticks,
      incomePts,
      expensePts,
      baselineY: PAD_TOP + PLOT_HEIGHT,
      incomeLine: buildSmoothPath(incomePts),
      incomeArea: buildAreaPath(incomePts, PAD_TOP + PLOT_HEIGHT),
      expenseLine: buildSmoothPath(expensePts),
      expenseArea: buildAreaPath(expensePts, PAD_TOP + PLOT_HEIGHT),
    };
  }, [data]);

  const activePoint = activeIndex !== null ? data[activeIndex] ?? null : null;
  const activeXPercent =
    activeIndex !== null && chartModel.incomePts[activeIndex]
      ? (chartModel.incomePts[activeIndex].x / CHART_WIDTH) * 100
      : 50;

  return (
    <Panel className={cn("flex flex-col", className)}>
      <PanelHeader className="mb-4 flex-wrap items-center">
        <div>
          <PanelTitle>Weekly cashflow</PanelTitle>
          <PanelSubtitle>Income vs expenses across this month</PanelSubtitle>
        </div>

        <div className="flex items-center gap-3">
          {/* Legend */}
          <div className="hidden items-center gap-3.5 text-[12px] text-ink-muted sm:flex">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-emerald-brand"
              />
              Income
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-ink"
              />
              Expenses
            </span>
          </div>

          {/* Chart Mode Segmented Pill */}
          <div
            role="tablist"
            aria-label="Cashflow chart style"
            className="inline-flex rounded-full border border-border-subtle bg-canvas p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "trend"}
              onClick={() => {
                setMode("trend");
                setActiveIndex(null);
              }}
              className={cn(
                "rounded-full px-3 py-1 text-[12px] font-medium transition-colors duration-150 cursor-pointer",
                mode === "trend"
                  ? "bg-ink text-white"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              Trend
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "bars"}
              onClick={() => {
                setMode("bars");
                setActiveIndex(null);
              }}
              className={cn(
                "rounded-full px-3 py-1 text-[12px] font-medium transition-colors duration-150 cursor-pointer",
                mode === "bars"
                  ? "bg-ink text-white"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              Bars
            </button>
          </div>
        </div>
      </PanelHeader>

      {!hasActivity ? (
        <div className="flex min-h-[216px] flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border-subtle bg-surface-subtle/70 px-4 text-center">
          <p className="text-[14px] font-medium text-ink">
            Belum ada arus kas bulan ini
          </p>
          <p className="mt-1 max-w-[34ch] text-[12.5px] text-ink-muted">
            Tambahkan pemasukan atau pengeluaran untuk melihat tren arus kas
            mingguan.
          </p>
        </div>
      ) : (
        <div className="relative flex-1 pt-1">
          {/* Mobile Legend */}
          <div className="mb-3 flex items-center gap-4 text-[12px] text-ink-muted sm:hidden">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-emerald-brand"
              />
              Income
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-ink"
              />
              Expenses
            </span>
          </div>

          {mode === "trend" ? (
            <div
              className="relative"
              onMouseLeave={() => setActiveIndex(null)}
            >
              <svg
                key="trend-chart"
                viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
                role="img"
                aria-label="Weekly cashflow area chart comparing income and expenses"
                className="h-[216px] w-full overflow-visible"
              >
                <defs>
                  <linearGradient
                    id="brim-income-gradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#1B6B52" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#1B6B52" stopOpacity="0.02" />
                  </linearGradient>
                  <linearGradient
                    id="brim-expense-gradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#14231F" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#14231F" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {/* Horizontal Gridlines & Y-Axis Labels */}
                {chartModel.ticks.map((tick) => (
                  <g key={tick.ratio}>
                    <line
                      x1={PAD_LEFT}
                      x2={CHART_WIDTH - PAD_RIGHT}
                      y1={tick.y}
                      y2={tick.y}
                      stroke="#E2E6E1"
                      strokeWidth="1"
                      strokeDasharray={tick.ratio === 0 ? undefined : "3 3"}
                    />
                    <text
                      x={PAD_LEFT - 10}
                      y={tick.y + 4}
                      textAnchor="end"
                      fill="#7E8E88"
                      fontSize="11"
                      className="tabular-nums"
                    >
                      {tick.value === 0
                        ? "Rp 0"
                        : formatCompactCurrency(tick.value)}
                    </text>
                  </g>
                ))}

                {/* Animated Layered Area + Smooth Curves */}
                <g className="animate-chart-reveal">
                  <path
                    d={chartModel.expenseArea}
                    fill="url(#brim-expense-gradient)"
                  />
                  <path
                    d={chartModel.incomeArea}
                    fill="url(#brim-income-gradient)"
                  />
                  <path
                    d={chartModel.expenseLine}
                    fill="none"
                    stroke="#14231F"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={chartModel.incomeLine}
                    fill="none"
                    stroke="#1B6B52"
                    strokeWidth="2.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>

                {/* Active Vertical Guide */}
                {activeIndex !== null && chartModel.incomePts[activeIndex] ? (
                  <line
                    x1={chartModel.incomePts[activeIndex].x}
                    x2={chartModel.incomePts[activeIndex].x}
                    y1={PAD_TOP}
                    y2={chartModel.baselineY}
                    stroke="#CCD3CB"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                ) : null}

                {/* Interactive Week Hit Columns, Data Dots, & X-Axis Labels */}
                {data.map((point, index) => {
                  const incPt = chartModel.incomePts[index];
                  const expPt = chartModel.expensePts[index];
                  const isActive = activeIndex === index;

                  return (
                    <g
                      key={point.week}
                      tabIndex={0}
                      role="button"
                      aria-label={`${point.week}: Income ${formatCurrency(point.income)}, Expenses ${formatCurrency(point.expenses)}`}
                      onMouseEnter={() => setActiveIndex(index)}
                      onFocus={() => setActiveIndex(index)}
                      onBlur={() => setActiveIndex(null)}
                      className="cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-brand"
                    >
                      {/* Wide invisible hover hit target */}
                      <rect
                        x={incPt.x - 42}
                        y={PAD_TOP}
                        width={84}
                        height={PLOT_HEIGHT + 24}
                        rx={8}
                        fill={isActive ? "rgba(27, 107, 82, 0.04)" : "transparent"}
                      />

                      <circle
                        cx={expPt.x}
                        cy={expPt.y}
                        r={isActive ? 5 : 3.5}
                        fill="#FFFFFF"
                        stroke="#14231F"
                        strokeWidth={isActive ? 2.5 : 2}
                        className="animate-chart-dot transition-[r] duration-150"
                        style={{ animationDelay: `${360 + index * 70}ms` }}
                      />
                      <circle
                        cx={incPt.x}
                        cy={incPt.y}
                        r={isActive ? 5.5 : 4}
                        fill="#FFFFFF"
                        stroke="#1B6B52"
                        strokeWidth={isActive ? 2.5 : 2}
                        className="animate-chart-dot transition-[r] duration-150"
                        style={{ animationDelay: `${320 + index * 70}ms` }}
                      />

                      <text
                        x={incPt.x}
                        y={CHART_HEIGHT - 8}
                        textAnchor="middle"
                        fill={isActive ? "#14231F" : "#53635E"}
                        fontSize="12"
                        fontWeight={isActive ? "600" : "500"}
                      >
                        {point.week}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Floating Tooltip Card (Finexa-inspired) */}
              {activePoint ? (
                <div
                  role="status"
                  className="pointer-events-none absolute top-2 z-10 min-w-[178px] -translate-x-1/2 rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 shadow-[0_8px_24px_rgba(20,35,31,0.1)] transition-opacity duration-150"
                  style={{
                    left: `${Math.max(22, Math.min(78, activeXPercent))}%`,
                  }}
                >
                  <p className="mb-1.5 text-[12px] font-semibold text-ink">
                    {activePoint.week}
                  </p>
                  <div className="space-y-1 text-[12px] tabular-nums">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-ink-muted">
                        <span className="h-2 w-2 rounded-full bg-emerald-brand" />
                        Income
                      </span>
                      <span className="font-semibold text-emerald-brand">
                        {formatCurrency(activePoint.income)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-ink-muted">
                        <span className="h-2 w-2 rounded-full bg-ink" />
                        Expenses
                      </span>
                      <span className="font-semibold text-ink">
                        {formatCurrency(activePoint.expenses)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div
              key="bars-chart"
              className="relative"
              onMouseLeave={() => setActiveIndex(null)}
            >
              {/* Grid Backdrop */}
              <div className="relative h-[186px] border-b border-border-subtle pt-2">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-2 bottom-0 flex flex-col justify-between"
                >
                  {[0, 1, 2, 3].map((line) => (
                    <div
                      key={line}
                      className="border-t border-dashed border-border-subtle/80"
                    />
                  ))}
                </div>

                <div className="relative z-[1] grid h-full grid-cols-4 items-end gap-2 sm:gap-5">
                  {data.map((point, index) => {
                    const isActive = activeIndex === index;
                    return (
                      <button
                        key={point.week}
                        type="button"
                        onMouseEnter={() => setActiveIndex(index)}
                        onFocus={() => setActiveIndex(index)}
                        onBlur={() => setActiveIndex(null)}
                        aria-label={`${point.week}: Income ${formatCurrency(point.income)}, Expenses ${formatCurrency(point.expenses)}`}
                        className={cn(
                          "flex h-full items-end justify-center gap-1.5 rounded-t-xl px-1.5 transition-colors duration-150 cursor-pointer",
                          isActive && "bg-canvas/70"
                        )}
                      >
                        <div
                          className="animate-bar-y w-5 rounded-t-[6px] bg-emerald-brand sm:w-7"
                          style={{
                            height: `${point.incomePct}%`,
                            animationDelay: `${index * 80}ms`,
                          }}
                        />
                        <div
                          className="animate-bar-y w-5 rounded-t-[6px] bg-ink sm:w-7"
                          style={{
                            height: `${point.expensesPct}%`,
                            animationDelay: `${index * 80 + 50}ms`,
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* X-axis Labels */}
              <div className="mt-2.5 grid grid-cols-4 text-center text-[12px] text-ink-muted">
                {data.map((point, index) => (
                  <span
                    key={point.week}
                    className={cn(
                      activeIndex === index && "font-semibold text-ink"
                    )}
                  >
                    <span className="sm:hidden">{point.shortLabel}</span>
                    <span className="hidden sm:inline">{point.week}</span>
                  </span>
                ))}
              </div>

              {/* Floating Tooltip for Bars */}
              {activePoint ? (
                <div
                  role="status"
                  className="pointer-events-none absolute top-2 right-2 z-10 min-w-[178px] rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 shadow-[0_8px_24px_rgba(20,35,31,0.1)]"
                >
                  <p className="mb-1.5 text-[12px] font-semibold text-ink">
                    {activePoint.week}
                  </p>
                  <div className="space-y-1 text-[12px] tabular-nums">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-ink-muted">
                        <span className="h-2 w-2 rounded-full bg-emerald-brand" />
                        Income
                      </span>
                      <span className="font-semibold text-emerald-brand">
                        {formatCurrency(activePoint.income)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-ink-muted">
                        <span className="h-2 w-2 rounded-full bg-ink" />
                        Expenses
                      </span>
                      <span className="font-semibold text-ink">
                        {formatCurrency(activePoint.expenses)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}
    </Panel>
  );
}
