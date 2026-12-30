"use client";

import { NotebookPen, Star } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { EmptyState } from "@/components/EmptyState";
import { AutoGrowTextarea } from "@/components/journal/AutoGrowTextarea";
import { MonthStepper } from "@/components/MonthStepper";
import { PageHeader } from "@/components/PageHeader";
import {
  dateKeyForDay,
  daysInMonthKey,
  formatMonthLabel,
  getTodayKey,
  weekdayName,
} from "@/lib/dates";

type JournalTab = "all" | "highlights";

export default function JournalPage() {
  const { data, activeMonth, setJournalNote, toggleJournalStar } = useApp();
  const [tab, setTab] = useState<JournalTab>("all");

  const todayKey = getTodayKey();
  const totalDays = daysInMonthKey(activeMonth);
  const monthLabel = formatMonthLabel(activeMonth);

  const dayEntries = Array.from({ length: totalDays }, (_, index) => {
    const day = index + 1;
    const dateKey = dateKeyForDay(activeMonth, day);
    const entry = data.journal[dateKey];
    return {
      day,
      dateKey,
      note: entry?.note ?? "",
      starred: entry?.starred ?? false,
    };
  });

  const notesCount = dayEntries.filter((entry) => entry.note.trim().length > 0).length;
  const starredEntries = dayEntries.filter((entry) => entry.starred);
  const entries = tab === "highlights" ? starredEntries : dayEntries;

  return (
    <div>
      <PageHeader
        kicker="ذاكرة الشهر"
        title="اليوميات"
        description="لحظات صغيرة تستحق أن تُحفظ. اكتب سطرًا واحدًا عن يومك، وميّز بالنجمة ما تريد العودة إليه في نهاية الشهر."
        actions={<MonthStepper />}
      />

      <div className="mb-5 flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="عرض اليوميات"
          className="inline-flex w-fit max-w-full items-center rounded-lg border border-line bg-surface p-0.5"
        >
          <button
            type="button"
            role="tab"
            id="journal-tab-all"
            aria-selected={tab === "all"}
            aria-controls="journal-panel"
            onClick={() => setTab("all")}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-[12px] transition-colors duration-200 ${
              tab === "all"
                ? "border-line bg-paper font-medium text-ink"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            <NotebookPen size={15} strokeWidth={1.5} />
            كل الأيام
            <span className="text-[10px] tabular-nums opacity-65">{notesCount}</span>
          </button>
          <button
            type="button"
            role="tab"
            id="journal-tab-highlights"
            aria-selected={tab === "highlights"}
            aria-controls="journal-panel"
            onClick={() => setTab("highlights")}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-[12px] transition-colors duration-200 ${
              tab === "highlights"
                ? "border-line bg-paper font-medium text-ink"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            <Star
              size={15}
              strokeWidth={1.5}
              className={tab === "highlights" ? "text-warn" : ""}
              fill={tab === "highlights" ? "currentColor" : "none"}
            />
            أبرز أحداث الشهر
            <span className="text-[10px] tabular-nums opacity-65">{starredEntries.length}</span>
          </button>
        </div>

        <p className="text-[11.5px] leading-5 text-muted">
          {tab === "highlights"
            ? "اللحظات التي منحتها نجمة، مجتمعة لمراجعة نهاية الشهر."
            : `${notesCount} ملاحظة · ${starredEntries.length} أيام مميزة`}
        </p>
      </div>

      <div
        id="journal-panel"
        role="tabpanel"
        aria-labelledby={tab === "all" ? "journal-tab-all" : "journal-tab-highlights"}
      >
        {entries.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface">
            <EmptyState
              icon={Star}
              title="لم تميّز أي يوم بعد"
              description="اضغط النجمة بجانب أي يوم من قائمة كل الأيام، وسيظهر هنا مع ملاحظته لمراجعة نهاية الشهر."
              action={
                <button
                  type="button"
                  onClick={() => setTab("all")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-4 py-2.5 text-[12.5px] font-medium text-ink transition-colors hover:bg-surface-2"
                >
                  العودة إلى كل الأيام
                </button>
              }
            />
          </div>
        ) : (
          <div>
            {entries.map(({ day, dateKey, note, starred }) => {
              const isFuture = dateKey > todayKey;
              const isToday = dateKey === todayKey;

              return (
                <article
                  key={dateKey}
                  className="grid grid-cols-[52px_minmax(0,1fr)] sm:grid-cols-[76px_minmax(0,1fr)]"
                >
                  <div
                    className={`relative border-l border-line py-5 pe-2 sm:pe-3 ${
                      isFuture ? "opacity-60" : ""
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[4.5px] top-[27px] h-[9px] w-[9px] rounded-full border ${
                        starred
                          ? "border-accent-solid bg-accent-solid"
                          : isToday
                            ? "border-accent-solid bg-surface"
                            : "border-line-strong bg-paper"
                      }`}
                    />
                    <p
                      className={`text-[22px] font-semibold leading-none tabular-nums ${
                        isToday ? "text-accent-text" : isFuture ? "text-faint" : "text-ink"
                      }`}
                    >
                      {day}
                    </p>
                    <p className="mt-1.5 text-[10px] leading-4 text-muted">
                      {weekdayName(dateKey)}
                    </p>
                    {isToday ? (
                      <span className="mt-1.5 inline-block rounded-md bg-accent-soft px-1.5 py-0.5 text-[9.5px] font-medium leading-none text-accent-text">
                        اليوم
                      </span>
                    ) : null}
                  </div>

                  <div className="min-w-0 py-2.5 ps-3 sm:ps-5">
                    <div
                      className={`rounded-xl border bg-surface p-3 transition-colors duration-200 sm:p-4 ${
                        starred
                          ? "border-accent/25"
                          : isToday
                            ? "border-accent/35"
                            : "border-line"
                      }`}
                    >
                      <div className="flex items-start gap-2 sm:gap-3">
                        {isFuture ? (
                          <p className="min-h-[54px] flex-1 px-2.5 py-2 text-[12.5px] leading-7 text-faint">
                            لم يأتِ هذا اليوم بعد.
                          </p>
                        ) : (
                          <AutoGrowTextarea
                            value={note}
                            onChange={(event) =>
                              setJournalNote(dateKey, event.target.value)
                            }
                            placeholder={
                              isToday
                                ? "موقف لطيف أو فكرة من يومك..."
                                : "اكتب لحظة تستحق أن تُحفظ..."
                            }
                            aria-label={`ملاحظة يوم ${day} ${monthLabel}`}
                            minHeight={54}
                            className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2.5 py-2 text-[13px] leading-7 text-ink transition-colors duration-200 placeholder:text-faint hover:border-line hover:bg-paper/70 focus:border-line focus:bg-paper/70 focus:outline-none focus:ring-1 focus:ring-accent/25"
                          />
                        )}

                        {!isFuture ? (
                          <button
                            type="button"
                            onClick={() => toggleJournalStar(dateKey)}
                            aria-pressed={starred}
                            aria-label={
                              starred
                                ? `إلغاء تمييز يوم ${day}`
                                : `تمييز يوم ${day} ضمن أبرز أحداث الشهر`
                            }
                            title={starred ? "إلغاء التمييز" : "أبرز أحداث الشهر"}
                            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors duration-200 ${
                              starred
                                ? "border-warn/30 bg-warn-soft text-warn"
                                : "border-line bg-surface text-faint hover:bg-surface-2 hover:text-ink"
                            }`}
                          >
                            <Star
                              size={16}
                              strokeWidth={1.5}
                              fill={starred ? "currentColor" : "none"}
                            />
                          </button>
                        ) : null}
                      </div>

                      {starred ? (
                        <p className="mt-1.5 flex items-center gap-1.5 pe-2.5 ps-2.5 text-[10.5px] leading-4 text-muted">
                          <Star
                            size={11}
                            strokeWidth={1.5}
                            className="shrink-0 text-warn"
                            fill="currentColor"
                          />
                          مميّز ضمن أبرز أحداث الشهر
                        </p>
                      ) : isToday ? (
                        <p className="mt-1.5 px-2.5 text-[10.5px] leading-4 text-muted">
                          سطر واحد يكفي.
                        </p>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
