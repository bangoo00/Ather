"use client";

import { BedDouble, Check, Minus, Moon } from "lucide-react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { EmptyState } from "@/components/EmptyState";
import { MonthStepper } from "@/components/MonthStepper";
import { PageHeader } from "@/components/PageHeader";
import { SleepChart, type SleepChartPoint } from "@/components/sleep/SleepChart";
import {
  formatDayMonth,
  formatMonthLabel,
  fromDateKey,
  getTodayKey,
  weekdayName,
} from "@/lib/dates";
import { getSleepRows, getSleepSummary } from "@/lib/metrics";
import { formatClock } from "@/lib/sleep";

export default function SleepPage() {
  const { data, activeMonth } = useApp();
  const todayKey = getTodayKey();
  const rows = getSleepRows(data, activeMonth);
  const summary = getSleepSummary(rows);

  const points: SleepChartPoint[] = rows
    .filter((row): row is typeof row & { hours: number } => row.hours !== null)
    .map((row) => ({
      day: fromDateKey(row.date).getDate(),
      date: row.date,
      hours: row.hours,
      bedtime: row.bedtime,
      wakeTime: row.wakeTime,
    }));

  // The log reads newest first; the chart stays in calendar order.
  const logRows = [...rows].reverse();
  const latestTodayEntry = data.sleep[todayKey];

  return (
    <div>
      <PageHeader
        kicker="استراحة الجسم"
        title="النوم"
        description="راقب إيقاع نومك بهدوء. الليالي الكافية تترك أثرها في نهارك، وفي صلاتك أيضًا."
        actions={<MonthStepper />}
      />

      <section
        aria-labelledby="sleep-chart-title"
        className="report-block rounded-xl border border-line bg-surface"
      >
        <div className="flex flex-col gap-3 border-b border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-paper text-muted">
              <Moon size={17} strokeWidth={1.5} />
            </span>
            <div>
              <h2 id="sleep-chart-title" className="text-[15px] font-semibold text-ink">
                منحنى ساعات النوم
              </h2>
              <p className="mt-1 text-[12px] leading-5 text-muted">
                لكل ليلة مسجّلة خلال {formatMonthLabel(activeMonth)}.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11.5px] text-muted">
            <span>
              المتوسط{" "}
              <span className="font-medium tabular-nums text-ink">
                {summary.avgHours !== null ? `${summary.avgHours.toFixed(1)} ساعة` : "—"}
              </span>
            </span>
            <span>
              ليالٍ كافية{" "}
              <span className="font-medium tabular-nums text-ink">
                {summary.enoughNights} من {summary.entries}
              </span>
            </span>
          </div>
        </div>

        <div className="px-2 pb-2 pt-3 sm:px-4">
          {points.length > 0 ? (
            <SleepChart points={points} />
          ) : (
            <EmptyState
              icon={Moon}
              title="لا توجد بيانات نوم لهذا الشهر"
              description="سجّل وقت النوم والاستيقاظ من صفحة اليوم، وسيظهر المنحنى هنا تلقائيًا."
              action={
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center rounded-lg bg-accent-solid px-4 py-2.5 text-[12.5px] font-medium text-on-accent transition-colors hover:bg-accent-solid-hover"
                >
                  الانتقال إلى اليوم
                </Link>
              }
            />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line px-4 py-3 text-[11.5px] text-muted sm:px-5">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="h-[1.5px] w-5 rounded-full bg-accent" />
            ساعات النوم
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-0 w-5 border-t border-dashed border-warn"
            />
            المعدل الموصى به 7.5 ساعات
          </span>
        </div>
      </section>

      <section
        aria-labelledby="sleep-log-title"
        className="report-block mt-5 overflow-hidden rounded-xl border border-line bg-surface"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
          <div>
            <h2 id="sleep-log-title" className="text-[15px] font-semibold text-ink">
              سجل الليالي
            </h2>
            <p className="mt-1 text-[12px] leading-5 text-muted">
              الأحدث أولًا · تُحسب الساعات تلقائيًا.
            </p>
            <p className="mt-0.5 text-[11px] leading-5 text-faint min-[720px]:hidden">
              اسحب الجدول أفقيًا لرؤية المجموع وكفاية النوم.
            </p>
          </div>
          <span className="shrink-0 text-[11.5px] tabular-nums text-muted">
            {summary.entries} ليلة
          </span>
        </div>

        {logRows.length === 0 ? (
          <EmptyState
            icon={BedDouble}
            title="لم تُسجّل أي ليلة في هذا الشهر"
            description={
              latestTodayEntry
                ? "سجل اليوم موجود، وسيظهر هنا بعد اكتمال وقت النوم والاستيقاظ."
                : "ابدأ بتسجيل نوم الليلة من صفحة اليوم."
            }
          />
        ) : (
          <div className="scroll-slim overflow-x-auto">
            <table className="w-full min-w-[620px] border-separate border-spacing-0 text-[12.5px]">
              <caption className="sr-only">
                سجل النوم لشهر {formatMonthLabel(activeMonth)}
              </caption>
              <thead>
                <tr className="bg-paper text-[11.5px] text-muted">
                  <th
                    scope="col"
                    className="border-b border-line px-4 py-2.5 text-right font-medium sm:px-5"
                  >
                    اليوم
                  </th>
                  <th
                    scope="col"
                    className="border-b border-line px-4 py-2.5 text-right font-medium"
                  >
                    وقت النوم
                  </th>
                  <th
                    scope="col"
                    className="border-b border-line px-4 py-2.5 text-right font-medium"
                  >
                    الاستيقاظ
                  </th>
                  <th
                    scope="col"
                    className="border-b border-line px-4 py-2.5 text-right font-medium"
                  >
                    المجموع
                  </th>
                  <th
                    scope="col"
                    className="border-b border-line px-4 py-2.5 text-center font-medium sm:px-5"
                  >
                    نمت كفاية؟
                  </th>
                </tr>
              </thead>
              <tbody className="[&>tr:last-child>th]:border-b-0 [&>tr:last-child>td]:border-b-0">
                {logRows.map((row) => (
                  <tr key={row.date} className="transition-colors duration-200 hover:bg-paper/60">
                    <th
                      scope="row"
                      className="border-b border-line px-4 py-3 text-right font-normal sm:px-5"
                    >
                      <span className="block text-[12.5px] font-medium text-ink">
                        {formatDayMonth(row.date)}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-muted">
                        {weekdayName(row.date)}
                      </span>
                    </th>
                    <td className="border-b border-line px-4 py-3 text-right tabular-nums text-ink">
                      <span dir="ltr" className="inline-block">
                        {formatClock(row.bedtime)}
                      </span>
                    </td>
                    <td className="border-b border-line px-4 py-3 text-right tabular-nums text-ink">
                      <span dir="ltr" className="inline-block">
                        {formatClock(row.wakeTime)}
                      </span>
                    </td>
                    <td className="border-b border-line px-4 py-3 text-right tabular-nums">
                      {row.hours !== null ? (
                        <span className="font-medium text-ink">
                          {row.hours.toFixed(1)}{" "}
                          <span className="text-[11.5px] font-normal text-muted">ساعة</span>
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="border-b border-line px-4 py-3 text-center sm:px-5">
                      <span
                        title={row.enough ? "نمت كفاية" : "لم أنم كفاية"}
                        aria-label={row.enough ? "نمت كفاية" : "لم أنم كفاية"}
                        role="img"
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-md ${
                          row.enough
                            ? "bg-good-soft text-good"
                            : "bg-empty text-muted"
                        }`}
                      >
                        {row.enough ? (
                          <Check size={14} strokeWidth={1.5} />
                        ) : (
                          <Minus size={14} strokeWidth={1.5} />
                        )}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
