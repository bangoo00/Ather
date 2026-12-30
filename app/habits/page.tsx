"use client";

import { Archive, Check, ChevronDown, Plus, Undo2 } from "lucide-react";
import { useState } from "react";
import { AddHabitModal } from "@/components/habits/AddHabitModal";
import { useApp } from "@/components/AppProvider";
import { MonthStepper } from "@/components/MonthStepper";
import { PageHeader } from "@/components/PageHeader";
import { FREQUENCY_LABELS } from "@/lib/constants";
import {
  dateKeyForDay,
  daysInMonthKey,
  formatDayMonth,
  formatMonthLabel,
  getTodayKey,
  isHabitScheduled,
  weekdayName,
} from "@/lib/dates";
import {
  getArchivedHabits,
  getElapsedDays,
  getHabitMonthStats,
  getHabitValue,
  getHabitsForMonth,
  isHabitComplete,
} from "@/lib/metrics";
import type { HabitInput } from "@/lib/types";

export default function HabitsPage() {
  const {
    data,
    activeMonth,
    currentMonth,
    setActiveMonth,
    addHabit,
    archiveHabit,
    restoreHabit,
    setHabitValue,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [archivedOpen, setArchivedOpen] = useState(false);

  const todayKey = getTodayKey();
  const totalDays = daysInMonthKey(activeMonth);
  const elapsedDays = getElapsedDays(activeMonth, todayKey);
  const habits = getHabitsForMonth(data, activeMonth);
  const archivedHabits = getArchivedHabits(data);
  const monthStats = getHabitMonthStats(data, activeMonth, todayKey);
  const isPastMonth = activeMonth !== currentMonth;

  const dayNumbers = Array.from({ length: totalDays }, (_, index) => index + 1);

  const handleAddHabit = (input: HabitInput) => {
    addHabit(input);
    setModalOpen(false);
    // A new habit always starts today, so show the current month where it appears.
    if (activeMonth !== currentMonth) setActiveMonth(currentMonth);
  };

  return (
    <div>
      <PageHeader
        kicker="أساس التغيير"
        title="العادات"
        description="عادة صغيرة تتكرر كل يوم تصنع أثرًا كبيرًا. سجّل إنجازك بضغطة، وأرشف ما انتهى دون أن تفقد بياناته."
        actions={<MonthStepper />}
      />

      <div className="mb-3.5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-ink">شبكة العادات الشهرية</h2>
          <p className="mt-1 text-[12px] leading-5 text-muted">
            {isPastMonth
              ? `أرشيف ${formatMonthLabel(activeMonth)} · البيانات محفوظة كما هي.`
              : "اضغط المربع لتسجيل الإنجاز، ومرّر أفقيًا لرؤية بقية الأيام."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-lg bg-accent-solid px-4 py-2.5 text-[12.5px] font-medium text-on-accent transition-colors duration-200 hover:bg-accent-solid-hover"
        >
          <Plus size={15} strokeWidth={1.5} />
          إضافة عادة جديدة
        </button>
      </div>

      <section
        aria-labelledby="habit-grid-heading"
        className="report-block overflow-hidden rounded-xl border border-line bg-surface"
      >
        <h2 id="habit-grid-heading" className="sr-only">
          شبكة العادات لشهر {formatMonthLabel(activeMonth)}
        </h2>

        <div className="scroll-slim overflow-x-auto">
          <table className="w-max min-w-full border-separate border-spacing-0 text-[12px]">
            <caption className="sr-only">
              إنجاز العادات لكل يوم من أيام {formatMonthLabel(activeMonth)}
            </caption>
            <thead>
              <tr>
                <th
                  scope="col"
                  className="sticky right-0 z-20 min-w-[210px] border-b border-l border-line bg-paper px-4 py-3 text-right text-[11.5px] font-medium text-muted"
                >
                  العادة
                </th>
                {dayNumbers.map((day) => {
                  const dateKey = dateKeyForDay(activeMonth, day);
                  const isToday = dateKey === todayKey;
                  const isFuture = dateKey > todayKey;
                  return (
                    <th
                      key={day}
                      scope="col"
                      title={`${weekdayName(dateKey)}، ${day} ${formatMonthLabel(activeMonth)}`}
                      className={`w-[30px] min-w-[30px] border-b border-l border-line/70 px-0 py-2 text-center text-[10.5px] font-medium tabular-nums ${
                        isToday
                          ? "bg-accent-soft text-accent-text"
                          : isFuture
                            ? "bg-paper text-faint"
                            : "bg-paper text-muted"
                      }`}
                    >
                      {day}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {habits.length === 0 ? (
                <tr>
                  <td
                    colSpan={totalDays + 1}
                    className="px-4 py-10 text-center text-[12.5px] text-muted"
                  >
                    لا توجد عادات نشطة في هذا الشهر. أضف عادة جديدة للبدء.
                  </td>
                </tr>
              ) : (
                habits.map((habit) => {
                  const logs = data.habitLogs[habit.id] ?? {};
                  return (
                    <tr key={habit.id} className="group">
                      <th
                        scope="row"
                        className="sticky right-0 z-10 min-w-[210px] border-b border-l border-line bg-surface px-4 py-2.5 text-right font-normal transition-colors duration-200 group-hover:bg-paper"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-ink">
                              <span className="truncate">{habit.name}</span>
                              {habit.pinned ? (
                                <span className="shrink-0 rounded-md bg-accent-soft px-1.5 py-0.5 text-[9.5px] font-medium leading-none text-accent-text">
                                  محورية
                                </span>
                              ) : null}
                            </p>
                            <p className="mt-1 text-[10.5px] leading-4 text-muted">
                              {habit.type === "numeric"
                                ? `رقمي · الهدف ${habit.target}`
                                : "نعم / لا"}{" "}
                              · {FREQUENCY_LABELS[habit.frequency]}
                              {habit.pinned ? " · أعظم عادة لك" : ""}
                            </p>
                          </div>
                          {!habit.pinned ? (
                            <button
                              type="button"
                              onClick={() => archiveHabit(habit.id)}
                              aria-label={`أرشفة ${habit.name}`}
                              title="أرشفة العادة (تبقى بياناتها محفوظة)"
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-faint transition-colors duration-200 hover:bg-empty hover:text-ink"
                            >
                              <Archive size={14} strokeWidth={1.5} />
                            </button>
                          ) : null}
                        </div>
                      </th>

                      {dayNumbers.map((day) => {
                        const dateKey = dateKeyForDay(activeMonth, day);
                        const exists = dateKey >= habit.createdAt;
                        const scheduled = exists && isHabitScheduled(habit, dateKey);
                        const isFuture = dateKey > todayKey;
                        const isToday = dateKey === todayKey;
                        const value = getHabitValue(data, habit.id, dateKey);
                        const complete = isHabitComplete(habit, value);
                        const cellTone = isToday
                          ? "bg-accent-soft/35 group-hover:bg-accent-soft/45"
                          : "bg-surface group-hover:bg-paper/70";

                        if (!scheduled || isFuture) {
                          const reason = !exists
                            ? "قبل بدء العادة"
                            : isFuture
                              ? "يوم لم يأتِ بعد"
                              : "غير مجدول في هذا اليوم";
                          return (
                            <td
                              key={dateKey}
                              title={reason}
                              className={`border-b border-l border-line/70 p-0 text-center ${cellTone}`}
                            >
                              <span
                                aria-hidden="true"
                                className="inline-flex h-[18px] w-[18px] items-center justify-center text-[12px] leading-none text-faint/50"
                              >
                                ·
                              </span>
                            </td>
                          );
                        }

                        if (habit.type === "numeric") {
                          const nextValue = complete ? 0 : Math.min(habit.target, value + 1);
                          return (
                            <td
                              key={dateKey}
                              className={`border-b border-l border-line/70 p-0 text-center ${cellTone}`}
                            >
                              <button
                                type="button"
                                onClick={() => setHabitValue(habit.id, dateKey, nextValue)}
                                aria-label={`${habit.name}، يوم ${day}: ${value} من ${habit.target}. ${
                                  complete
                                    ? "الهدف مكتمل، اضغط لإعادة الضبط"
                                    : "اضغط للزيادة"
                                }`}
                                title={`${value} من ${habit.target} · اضغط للزيادة، وعند اكتمال الهدف يعود إلى صفر`}
                                className={`inline-flex h-[18px] w-[18px] items-center justify-center rounded-sm border text-[9.5px] font-medium leading-none tabular-nums transition-colors duration-150 ${
                                  complete
                                    ? "border-accent-solid bg-accent-solid text-on-accent hover:bg-accent-solid-hover"
                                    : value > 0
                                      ? "border-accent/40 bg-accent-soft text-accent-text hover:border-accent"
                                      : "border-line-strong bg-surface text-transparent hover:border-accent/60 hover:bg-accent-soft"
                                } ${isToday && value === 0 ? "ring-1 ring-accent/25 ring-offset-1 ring-offset-paper" : ""}`}
                              >
                                {value > 0 ? (
                                  <span key={value} className="animate-pop">
                                    {value}
                                  </span>
                                ) : (
                                  "0"
                                )}
                              </button>
                            </td>
                          );
                        }

                        return (
                          <td
                            key={dateKey}
                            className={`border-b border-l border-line/70 p-0 text-center ${cellTone}`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setHabitValue(habit.id, dateKey, complete ? 0 : habit.target)
                              }
                              aria-pressed={complete}
                              aria-label={`${habit.name}، يوم ${day}: ${
                                complete ? "مكتمل" : "غير مكتمل"
                              }. اضغط للتبديل`}
                              title={complete ? "مكتمل · اضغط للإلغاء" : "اضغط للتسجيل"}
                              className={`inline-flex h-[18px] w-[18px] items-center justify-center rounded-sm border transition-colors duration-150 ${
                                complete
                                  ? "border-accent-solid bg-accent-solid text-on-accent hover:bg-accent-solid-hover"
                                  : "border-line-strong bg-surface hover:border-accent/60 hover:bg-accent-soft"
                              } ${isToday && !complete ? "ring-1 ring-accent/25 ring-offset-1 ring-offset-paper" : ""}`}
                            >
                              {complete ? (
                                <Check
                                  size={12}
                                  strokeWidth={1.5}
                                  className="animate-pop"
                                />
                              ) : null}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-line px-4 py-3.5 text-[11.5px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-sm border border-accent-solid bg-accent-solid"
              />
              مكتمل
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-sm border border-accent/40 bg-accent-soft"
              />
              جزئي (رقمي)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-sm border border-line-strong bg-surface"
              />
              غير مسجّل
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="text-faint">
                ·
              </span>
              غير مجدول
            </span>
          </div>
          <p className="tabular-nums">
            {elapsedDays > 0 && monthStats.scheduled > 0
              ? `${monthStats.completed} من ${monthStats.scheduled} إنجاز مجدول`
              : `${habits.length} عادات نشطة`}
          </p>
        </div>
      </section>

      {archivedHabits.length > 0 ? (
        <section className="mt-4 rounded-xl border border-line bg-surface">
          <button
            type="button"
            onClick={() => setArchivedOpen((value) => !value)}
            aria-expanded={archivedOpen}
            aria-controls="archived-habits-panel"
            className="flex w-full items-center justify-between gap-3 rounded-xl px-4 py-4 text-right transition-colors duration-200 hover:bg-paper/60 sm:px-5"
          >
            <span className="flex items-center gap-3">
              <Archive size={17} strokeWidth={1.5} className="shrink-0 text-muted" />
              <span>
                <span className="block text-[13px] font-medium text-ink">
                  العادات المؤرشفة
                </span>
                <span className="mt-0.5 block text-[11.5px] leading-5 text-muted">
                  تبقى بياناتها محفوظة في الأشهر السابقة، ويمكن استعادتها.
                </span>
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-2 text-[11.5px] tabular-nums text-muted">
              {archivedHabits.length}
              <ChevronDown
                size={16}
                strokeWidth={1.5}
                className={`transition-transform duration-200 ${
                  archivedOpen ? "rotate-180" : ""
                }`}
              />
            </span>
          </button>

          {archivedOpen ? (
            <ul
              id="archived-habits-panel"
              className="animate-pop divide-y divide-line border-t border-line"
            >
              {archivedHabits.map((habit) => (
                <li
                  key={habit.id}
                  className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-ink">{habit.name}</p>
                    <p className="mt-1 text-[11.5px] leading-5 text-muted">
                      {habit.type === "numeric" ? `رقمي · الهدف ${habit.target}` : "نعم / لا"}{" "}
                      · {FREQUENCY_LABELS[habit.frequency]}
                      {habit.archivedAt ? ` · أُرشفت في ${formatDayMonth(habit.archivedAt)}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => restoreHabit(habit.id)}
                    className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-[12px] font-medium text-ink transition-colors duration-200 hover:bg-surface-2"
                  >
                    <Undo2 size={14} strokeWidth={1.5} />
                    استعادة
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {modalOpen ? (
        <AddHabitModal onClose={() => setModalOpen(false)} onSubmit={handleAddHabit} />
      ) : null}
    </div>
  );
}

