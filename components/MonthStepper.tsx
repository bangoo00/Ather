"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useApp } from "./AppProvider";
import { formatMonthLabel } from "@/lib/dates";

export function MonthStepper() {
  const { activeMonth, goPrevMonth, goNextMonth, canGoPrev, canGoNext } = useApp();

  return (
    <div className="inline-flex items-center gap-0.5 rounded-lg border border-line bg-surface p-1">
      <button
        type="button"
        onClick={goPrevMonth}
        disabled={!canGoPrev}
        aria-label="الشهر السابق"
        title="الشهر السابق"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink disabled:pointer-events-none disabled:opacity-30"
      >
        <ChevronRight size={17} strokeWidth={1.5} />
      </button>
      <span className="min-w-[108px] px-2 text-center text-[12.5px] font-medium tabular-nums text-ink">
        {formatMonthLabel(activeMonth)}
      </span>
      <button
        type="button"
        onClick={goNextMonth}
        disabled={!canGoNext}
        aria-label="الشهر التالي"
        title="الشهر التالي"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink disabled:pointer-events-none disabled:opacity-30"
      >
        <ChevronLeft size={17} strokeWidth={1.5} />
      </button>
    </div>
  );
}
