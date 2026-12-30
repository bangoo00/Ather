"use client";

import { Award, CircleCheck, Layers } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { MonthStepper } from "@/components/MonthStepper";
import { PageHeader } from "@/components/PageHeader";
import { PrayerStatusIcon } from "@/components/PrayerStatusIcon";
import {
  PRAYER_LABELS,
  PRAYER_NAMES,
  PRAYER_STATUS_LABELS,
  SUNNAH_STEP,
} from "@/lib/constants";
import {
  dateKeyForDay,
  daysInMonthKey,
  formatMonthLabel,
  getTodayKey,
  weekdayName,
} from "@/lib/dates";
import { formatDecimal, formatPercent } from "@/lib/format";
import { getElapsedDays, getPrayerKpis, getSunnahTotal } from "@/lib/metrics";

type Scope = "month" | "week";

function KpiCard({
  icon: Icon,
  label,
  value,
  unit,
  hint,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  unit?: string;
  hint: string;
}) {
  return (
    <article className="report-card rounded-xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12px] leading-5 text-muted">{label}</p>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-paper text-muted">
          <Icon size={16} strokeWidth={1.5} />
        </span>
      </div>
      <p className="mt-2.5 flex items-baseline gap-1.5 text-[27px] font-semibold leading-none tabular-nums text-ink">
        <span dir="ltr">{value}</span>
        {unit ? <span className="text-[12.5px] font-normal text-muted">{unit}</span> : null}
      </p>
      <p className="mt-2.5 text-[11.5px] leading-5 tabular-nums text-muted">{hint}</p>
    </article>
  );
}

export default function PrayersPage() {
  const { data, activeMonth, cyclePrayerStatus, setSunnah } = useApp();
  const [scope, setScope] = useState<Scope>("month");

  const todayKey = getTodayKey();
  const kpis = getPrayerKpis(data, activeMonth);
  const sunnahTotal = getSunnahTotal(data, activeMonth);
  const elapsedDays = getElapsedDays(activeMonth, todayKey);
  const sunnahAverage = elapsedDays > 0 ? sunnahTotal / elapsedDays : null;
  const totalDays = daysInMonthKey(activeMonth);

  const visibleDays = Array.from({ length: totalDays }, (_, index) => index + 1).filter(
    (day) => {
      if (scope === "month") return true;
      if (elapsedDays <= 0) return false;
      const firstDay = Math.max(1, elapsedDays - 6);
      return day >= firstDay && day <= elapsedDays;
    },
  );

  return (
    <div>
      <PageHeader
        kicker="سجل الصلاة"
        title="الصلوات والسنن"
        description="سجل هادئ لصلواتك الخمس وسننك الرواتب. اضغط أي خلية لتغيير حالتها."
        actions={<MonthStepper />}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <KpiCard
          icon={CircleCheck}
          label="نسبة الصلوات في وقتها"
          value={formatPercent(kpis.rate)}
          hint={
            kpis.logged > 0
              ? `${kpis.onTime} من ${kpis.logged} صلاة مسجّلة`
              : "لم تُسجّل أي صلاة في هذا الشهر بعد"
          }
        />
        <KpiCard
          icon={Award}
          label="أكثر صلاة انضباطاً"
          value={kpis.best?.label ?? "—"}
          hint={
            kpis.best
              ? `${formatPercent(kpis.best.rate)} في وقتها · ${kpis.best.onTime} من ${kpis.best.logged}`
              : "تظهر النتيجة بعد تسجيل الصلوات"
          }
        />
        <KpiCard
          icon={Layers}
          label="مجموع ركعات السنن"
          value={String(sunnahTotal)}
          unit="ركعة"
          hint={
            sunnahAverage !== null
              ? `بمعدل ${formatDecimal(sunnahAverage, 1)} ركعة في اليوم`
              : "لا توجد ركعات مسجّلة"
          }
        />
      </div>

      <section
        aria-labelledby="prayer-ledger-title"
        className="report-block mt-5 overflow-hidden rounded-xl border border-line bg-surface"
      >
        <div className="flex flex-col gap-3 border-b border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 id="prayer-ledger-title" className="text-[15px] font-semibold text-ink">
              سجل الشهر
            </h2>
            <p className="mt-1 text-[12px] leading-5 text-muted">
              {scope === "week"
                ? "يعرض آخر 7 أيام مسجّلة في الشهر."
                : "كل أيام الشهر في دفتر واحد."}
            </p>
          </div>

          <div
            role="group"
            aria-label="نطاق العرض"
            className="inline-flex w-fit items-center rounded-lg border border-line bg-paper p-0.5"
          >
            {(
              [
                { value: "month", label: "كل الشهر" },
                { value: "week", label: "هذا الأسبوع" },
              ] as const
            ).map((option) => {
              const active = scope === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setScope(option.value)}
                  className={`rounded-md px-3 py-1.5 text-[12px] transition-colors duration-200 ${
                    active
                      ? "border border-line bg-surface font-medium text-ink"
                      : "border border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="scroll-slim overflow-x-auto">
          <table className="w-full min-w-[840px] border-separate border-spacing-0 text-[12.5px]">
            <caption className="sr-only">
              سجل الصلوات والسنن لشهر {formatMonthLabel(activeMonth)}
            </caption>
            <thead>
              <tr className="bg-paper text-[11.5px] text-muted">
                <th
                  scope="col"
                  className="sticky right-0 z-20 min-w-[172px] border-b border-l border-line bg-paper px-4 py-2.5 text-right font-medium"
                >
                  اليوم
                </th>
                {PRAYER_NAMES.map((prayer) => (
                  <th
                    key={prayer}
                    scope="col"
                    className="border-b border-l border-line bg-paper px-2 py-2.5 text-center font-medium"
                  >
                    {PRAYER_LABELS[prayer]}
                  </th>
                ))}
                <th
                  scope="col"
                  className="border-b border-line bg-paper px-2 py-2.5 text-center font-medium"
                >
                  السنن
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleDays.length === 0 ? (
                <tr>
                  <td
                    colSpan={PRAYER_NAMES.length + 2}
                    className="px-4 py-10 text-center text-[12.5px] text-muted"
                  >
                    لا توجد أيام لعرضها في هذا النطاق.
                  </td>
                </tr>
              ) : (
                visibleDays.map((day) => {
                  const dateKey = dateKeyForDay(activeMonth, day);
                  const dayPrayers = data.prayers[dateKey] ?? {};
                  const isFuture = dateKey > todayKey;
                  const isToday = dateKey === todayKey;
                  const sunnahValue = data.sunnah[dateKey] ?? 0;

                  return (
                    <tr key={dateKey} className="group">
                      <th
                        scope="row"
                        className={`sticky right-0 z-10 border-b border-l border-line px-4 py-2.5 text-right font-normal transition-colors duration-200 ${
                          isToday
                            ? "bg-paper"
                            : "bg-surface group-hover:bg-paper/70"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`text-[13px] font-medium tabular-nums ${
                              isToday
                                ? "text-accent-text"
                                : isFuture
                                  ? "text-faint"
                                  : "text-ink"
                            }`}
                          >
                            {day}
                          </span>
                          <span
                            className={`text-[11px] ${
                              isFuture ? "text-faint" : "text-muted"
                            }`}
                          >
                            {weekdayName(dateKey)}
                          </span>
                          {isToday ? (
                            <span className="rounded-md bg-accent-soft px-1.5 py-0.5 text-[10px] font-medium leading-none text-accent-text">
                              اليوم
                            </span>
                          ) : null}
                          {isFuture ? (
                            <span className="text-[10px] text-faint">قادم</span>
                          ) : null}
                        </span>
                      </th>

                      {PRAYER_NAMES.map((prayer) => {
                        const status = dayPrayers[prayer] ?? null;
                        const activeTone = status
                          ? status === "ontime"
                            ? "border-good/25 bg-good-soft text-good"
                            : "border-warn/25 bg-warn-soft text-warn"
                          : "";
                        return (
                          <td
                            key={prayer}
                            className={`border-b border-l border-line p-1.5 text-center transition-colors duration-200 ${
                              isToday
                                ? "bg-paper/70"
                                : "bg-surface group-hover:bg-paper/40"
                            }`}
                          >
                            {isFuture ? (
                              <span className="text-faint" aria-hidden="true">
                                —
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => cyclePrayerStatus(dateKey, prayer)}
                                aria-label={`${PRAYER_LABELS[prayer]} يوم ${day} ${formatMonthLabel(
                                  activeMonth,
                                )}: ${
                                  status ? PRAYER_STATUS_LABELS[status] : "غير مسجّلة"
                                }. اضغط لتغيير الحالة`}
                                title="اضغط لتغيير الحالة"
                                className={`inline-flex w-full min-w-[88px] items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11.5px] transition-colors duration-200 ${
                                  activeTone ||
                                  "border-transparent text-muted hover:border-line hover:bg-paper hover:text-ink"
                                }`}
                              >
                                {status ? (
                                  <span
                                    key={status}
                                    className="animate-pop inline-flex items-center gap-1.5"
                                  >
                                    <PrayerStatusIcon status={status} size={14} />
                                    <span className="whitespace-nowrap">
                                      {PRAYER_STATUS_LABELS[status]}
                                    </span>
                                  </span>
                                ) : (
                                  <span className="whitespace-nowrap">غير مسجّلة</span>
                                )}
                              </button>
                            )}
                          </td>
                        );
                      })}

                      <td
                        className={`border-b border-line p-1.5 text-center transition-colors duration-200 ${
                          isToday
                            ? "bg-paper/70"
                            : "bg-surface group-hover:bg-paper/40"
                        }`}
                      >
                        {isFuture ? (
                          <span className="text-faint" aria-hidden="true">
                            —
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setSunnah(
                                dateKey,
                                sunnahValue >= 12 ? 0 : sunnahValue + SUNNAH_STEP,
                              )
                            }
                            aria-label={`سنن يوم ${day}: ${sunnahValue} ركعة. اضغط للزيادة ركعتين حتى 12 ثم إعادة الضبط`}
                            title="اضغط للزيادة ركعتين حتى 12، ثم العودة إلى صفر"
                            className={`inline-flex min-w-[64px] items-center justify-center gap-1 rounded-lg border border-transparent px-2 py-1.5 text-[12px] tabular-nums transition-colors duration-200 hover:border-line hover:bg-paper ${
                              sunnahValue > 0
                                ? "font-medium text-ink"
                                : "text-faint hover:text-ink"
                            }`}
                          >
                            {sunnahValue > 0 ? (
                              <>
                                {sunnahValue}
                                <span className="text-[10.5px] font-normal text-muted">ركعة</span>
                              </>
                            ) : (
                              "—"
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line px-4 py-3.5 text-[11.5px] text-muted sm:px-5">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-good" />
            في وقتها
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-warn" />
            متأخرة أو قضاء
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-line-strong" />
            غير مسجّلة
          </span>
          <span className="text-faint">خلية الصلاة تنتقل بين الحالات الأربع بضغطة واحدة.</span>
          <span className="text-faint min-[1160px]:hidden">
            مرّر الجدول أفقيًا لرؤية بقية الأعمدة.
          </span>
        </div>
      </section>
    </div>
  );
}
