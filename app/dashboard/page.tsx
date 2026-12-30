"use client";

import {
  Check,
  Flame,
  Layers,
  ListChecks,
  Minus,
  Moon,
  NotebookPen,
  Plus,
  Sprout,
  Star,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/EmptyState";
import { PrayerStatusIcon } from "@/components/PrayerStatusIcon";
import { useApp } from "@/components/AppProvider";
import {
  KEYSTONE_SUBTITLE,
  MAX_SUNNAH,
  PRAYER_LABELS,
  PRAYER_NAMES,
  PRAYER_STATUS_LABELS,
  SUNNAH_STEP,
} from "@/lib/constants";
import {
  formatFullDate,
  getCurrentHour,
  getTodayKey,
  isHabitScheduled,
} from "@/lib/dates";
import {
  getHabitValue,
  getKeystoneHabit,
  getKeystoneStreak,
  getTodayProgress,
  isHabitComplete,
} from "@/lib/metrics";
import { calculateSleepHours } from "@/lib/sleep";
import type { PrayerName, PrayerStatus } from "@/lib/types";

const STATUS_OPTIONS: PrayerStatus[] = ["ontime", "late", "qada"];

function greetingForNow(): string {
  const hour = getCurrentHour();
  if (hour >= 5 && hour < 12) return "صباح الخير";
  if (hour >= 12 && hour < 18) return "نهارك هادئ";
  return "مساء الخير";
}

export default function TodayPage() {
  const {
    data,
    setPrayerStatus,
    stepSunnah,
    setHabitValue,
    setSleep,
    setJournalNote,
    toggleJournalStar,
  } = useApp();

  const todayKey = getTodayKey();
  const progress = getTodayProgress(data, todayKey);
  const keystone = getKeystoneHabit(data);
  const streak = getKeystoneStreak(data, todayKey);
  const [openPrayer, setOpenPrayer] = useState<PrayerName | null>(null);

  const todayPrayers = data.prayers[todayKey] ?? {};
  const loggedPrayers = PRAYER_NAMES.filter((prayer) => Boolean(todayPrayers[prayer])).length;
  const sunnahValue = data.sunnah[todayKey] ?? 0;

  const extraHabits = data.habits
    .filter((habit) => !habit.pinned && habit.archivedAt === null && habit.createdAt <= todayKey)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const sleepEntry = data.sleep[todayKey];
  const sleepHours = calculateSleepHours(sleepEntry?.bedtime ?? "", sleepEntry?.wakeTime ?? "");
  const enoughSleep = sleepEntry?.enough ?? false;

  const journalEntry = data.journal[todayKey];
  const journalNote = journalEntry?.note ?? "";
  const starred = journalEntry?.starred ?? false;

  const keystoneDone =
    keystone !== null && isHabitComplete(keystone, getHabitValue(data, keystone.id, todayKey));

  return (
    <div>
      <header className="mb-6 sm:mb-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="flex items-center gap-2.5 text-[11.5px] font-medium text-accent-text">
              <span aria-hidden="true" className="h-px w-5 bg-accent/50" />
              <span className="tabular-nums">{formatFullDate(todayKey)}</span>
            </p>
            <h1 className="mt-2.5 text-[28px] font-semibold leading-[1.25] tracking-[-0.01em] text-ink sm:text-[32px]">
              {greetingForNow()}
            </h1>
            <p className="mt-2 max-w-xl text-[13.5px] leading-7 text-muted">
              سجّل صلواتك وعاداتك بهدوء، ثم أنهِ يومك بملاحظة قصيرة. أقل من خمس دقائق تكفي.
            </p>
          </div>

          <div className="w-full sm:w-60">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-[11.5px] text-muted">إنجاز اليوم</span>
              <span className="text-[21px] font-semibold leading-none tabular-nums text-ink">
                {progress.percent}%
              </span>
            </div>
            <div
              className="mt-2.5 h-[3px] w-full overflow-hidden rounded-full bg-line"
              role="progressbar"
              aria-label="نسبة إنجاز اليوم"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress.percent}
            >
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] tabular-nums text-muted">
              أنجزت {progress.completed} من {progress.total} خطوات
            </p>
          </div>
        </div>
      </header>

      {/* 1 — Daily prayers */}
      <section
        aria-labelledby="today-prayers-title"
        className="rounded-xl border border-line bg-surface"
      >
        <div className="flex flex-col gap-1 border-b border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 id="today-prayers-title" className="text-[15px] font-semibold text-ink">
              الصلوات اليومية
            </h2>
            <p className="mt-1 text-[12px] text-muted">
              اضغط على الصلاة لتسجيل حالتها.
            </p>
          </div>
          <span className="text-[11.5px] tabular-nums text-muted">
            {loggedPrayers} من {PRAYER_NAMES.length} مسجّلة
          </span>
        </div>

        <div className="p-3 sm:p-5">
          <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
            {PRAYER_NAMES.map((prayer) => {
              const status = todayPrayers[prayer] ?? null;
              const isOpen = openPrayer === prayer;
              const tone = status
                ? status === "ontime"
                  ? "border-good/25 bg-good-soft text-good"
                  : "border-warn/25 bg-warn-soft text-warn"
                : "border-line bg-paper text-muted hover:border-line-strong hover:bg-surface-2";
              return (
                <button
                  key={prayer}
                  type="button"
                  onClick={() => setOpenPrayer(isOpen ? null : prayer)}
                  aria-expanded={isOpen}
                  aria-controls="prayer-status-panel"
                  className={`flex min-h-[86px] flex-col items-center justify-center gap-1.5 rounded-lg border px-1 py-3 transition-colors duration-200 sm:min-h-[96px] ${tone} ${
                    isOpen ? "ring-2 ring-accent/20" : ""
                  }`}
                >
                  <span
                    className={`text-[12.5px] font-medium sm:text-[13.5px] ${
                      status ? "" : "text-ink"
                    }`}
                  >
                    {PRAYER_LABELS[prayer]}
                  </span>
                  <PrayerStatusIcon status={status} size={16} />
                  <span className="text-[10px] leading-none sm:text-[11px]">
                    {status ? PRAYER_STATUS_LABELS[status] : "لم تُسجّل"}
                  </span>
                </button>
              );
            })}
          </div>

          {openPrayer ? (
            <div
              id="prayer-status-panel"
              className="animate-pop mt-3 rounded-lg border border-line bg-paper p-3 sm:mt-4 sm:flex sm:items-center sm:justify-between sm:gap-3"
            >
              <p className="mb-2.5 text-[12px] text-muted sm:mb-0">
                حالة صلاة <span className="font-medium text-ink">{PRAYER_LABELS[openPrayer]}</span>
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {STATUS_OPTIONS.map((status) => {
                  const selected = todayPrayers[openPrayer] === status;
                  const selectedTone =
                    status === "ontime"
                      ? "border-good/30 bg-good-soft text-good"
                      : "border-warn/30 bg-warn-soft text-warn";
                  return (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setPrayerStatus(todayKey, openPrayer, status);
                        setOpenPrayer(null);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[12px] font-medium transition-colors duration-200 ${
                        selected
                          ? selectedTone
                          : "border-line bg-surface text-muted hover:bg-surface-2 hover:text-ink"
                      }`}
                    >
                      <PrayerStatusIcon status={status} size={14} />
                      {PRAYER_STATUS_LABELS[status]}
                    </button>
                  );
                })}
                {todayPrayers[openPrayer] ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPrayerStatus(todayKey, openPrayer, null);
                      setOpenPrayer(null);
                    }}
                    className="rounded-lg px-2.5 py-2 text-[12px] text-muted transition-colors hover:text-ink"
                  >
                    مسح
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:mt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-paper text-muted">
                <Layers size={17} strokeWidth={1.5} />
              </span>
              <div>
                <p className="text-[13px] font-medium text-ink">ركعات السنن الرواتب</p>
                <p className="mt-0.5 text-[11.5px] leading-5 text-muted">
                  قبل الفرائض وبعدها · 12 ركعة في اليوم الكامل
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <button
                type="button"
                onClick={() => stepSunnah(todayKey, -SUNNAH_STEP)}
                disabled={sunnahValue <= 0}
                aria-label="إنقاص ركعتين"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink disabled:pointer-events-none disabled:opacity-35"
              >
                <Minus size={15} strokeWidth={1.5} />
              </button>
              <span
                className="min-w-[88px] text-center text-[13px] font-medium tabular-nums text-ink"
                aria-live="polite"
              >
                {sunnahValue} <span className="font-normal text-muted">ركعة</span>
              </span>
              <button
                type="button"
                onClick={() => stepSunnah(todayKey, SUNNAH_STEP)}
                disabled={sunnahValue >= MAX_SUNNAH}
                aria-label="زيادة ركعتين"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink disabled:pointer-events-none disabled:opacity-35"
              >
                <Plus size={15} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2 — Pinned keystone habit */}
      {keystone ? (
        <section
          aria-labelledby="keystone-habit-title"
          className="mt-4 rounded-xl border border-line border-s-[3px] border-s-accent-solid bg-surface p-4 sm:mt-5 sm:p-5"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="flex items-start gap-3.5">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-text">
                <Sprout size={19} strokeWidth={1.5} />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <h2
                    id="keystone-habit-title"
                    className="text-[15px] font-semibold text-ink"
                  >
                    {keystone.name}
                  </h2>
                  <span className="text-[12px] text-accent-text">({KEYSTONE_SUBTITLE})</span>
                </div>
                <p className="mt-1.5 text-[12px] leading-5 text-muted">
                  عادة صغيرة تتكرر كل يوم، وأثرها أكبر من حجمها.
                </p>
                <p className="mt-2.5 inline-flex items-center gap-1.5 text-[12px] font-medium tabular-nums text-ink">
                  <Flame size={14} strokeWidth={1.5} className="text-warn" />
                  {streak} يوم متتالي
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setHabitValue(keystone.id, todayKey, keystoneDone ? 0 : keystone.target)
              }
              aria-pressed={keystoneDone}
              className={`inline-flex shrink-0 items-center justify-center gap-2.5 rounded-lg border px-4 py-2.5 text-[13px] font-medium transition-colors duration-200 ${
                keystoneDone
                  ? "border-accent-solid bg-accent-solid text-on-accent hover:bg-accent-solid-hover"
                  : "border-line-strong bg-surface text-ink hover:border-accent/50 hover:bg-accent-soft"
              }`}
            >
              <span
                className={`inline-flex h-[18px] w-[18px] items-center justify-center rounded-sm border transition-colors duration-200 ${
                  keystoneDone
                    ? "border-on-accent/40 bg-on-accent/15"
                    : "border-line-strong bg-paper"
                }`}
              >
                {keystoneDone ? <Check size={12} strokeWidth={1.5} /> : null}
              </span>
              {keystoneDone ? "تم إنجاز ورد اليوم" : "إنجاز ورد اليوم"}
            </button>
          </div>
        </section>
      ) : null}

      {/* 3 — Secondary habits */}
      <section
        aria-labelledby="extra-habits-title"
        className="mt-4 rounded-xl border border-line bg-surface sm:mt-5"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
          <div>
            <h2 id="extra-habits-title" className="text-[15px] font-semibold text-ink">
              العادات الإضافية
            </h2>
            <p className="mt-1 text-[12px] text-muted">لمسات صغيرة تضيفها إلى روتينك.</p>
          </div>
          <Link
            href="/habits"
            className="shrink-0 text-[12px] font-medium text-accent-text underline-offset-4 transition-colors hover:underline"
          >
            إدارة العادات
          </Link>
        </div>

        {extraHabits.length === 0 ? (
          <EmptyState
            icon={ListChecks}
            title="لا توجد عادات إضافية بعد"
            description="أضف عادة جديدة من صفحة العادات، وستظهر هنا كقائمة سريعة."
            action={
              <Link
                href="/habits"
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent-solid px-4 py-2.5 text-[12.5px] font-medium text-on-accent transition-colors hover:bg-accent-solid-hover"
              >
                <Plus size={15} strokeWidth={1.5} />
                إضافة عادة جديدة
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-line">
            {extraHabits.map((habit) => {
              const scheduled = isHabitScheduled(habit, todayKey);
              const value = getHabitValue(data, habit.id, todayKey);
              const complete = isHabitComplete(habit, value);

              return (
                <li
                  key={habit.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {habit.type === "boolean" ? (
                      <button
                        type="button"
                        disabled={!scheduled}
                        onClick={() =>
                          setHabitValue(habit.id, todayKey, complete ? 0 : habit.target)
                        }
                        aria-pressed={complete}
                        aria-label={
                          complete
                            ? `إلغاء إنجاز ${habit.name}`
                            : `تسجيل إنجاز ${habit.name}`
                        }
                        className={`inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-sm border transition-colors duration-200 disabled:opacity-40 ${
                          complete
                            ? "border-accent-solid bg-accent-solid text-on-accent"
                            : "border-line-strong bg-surface hover:border-accent/60"
                        }`}
                      >
                        {complete ? <Check size={12} strokeWidth={1.5} /> : null}
                      </button>
                    ) : null}
                    <span
                      className={`truncate text-[13px] ${
                        scheduled ? "text-ink" : "text-muted"
                      }`}
                    >
                      {habit.name}
                    </span>
                    {!scheduled ? (
                      <span className="shrink-0 rounded-md bg-empty px-2 py-0.5 text-[10.5px] text-muted">
                        ليس اليوم
                      </span>
                    ) : null}
                  </div>

                  {habit.type === "numeric" ? (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!scheduled || value <= 0}
                        onClick={() => setHabitValue(habit.id, todayKey, value - 1)}
                        aria-label={`إنقاص ${habit.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-surface text-muted transition-colors hover:bg-surface-2 hover:text-ink disabled:pointer-events-none disabled:opacity-35"
                      >
                        <Minus size={13} strokeWidth={1.5} />
                      </button>
                      <span
                        className={`min-w-[58px] text-center text-[12px] tabular-nums ${
                          complete ? "font-medium text-good" : "text-muted"
                        }`}
                      >
                        {value} / {habit.target}
                      </span>
                      <button
                        type="button"
                        disabled={!scheduled || complete}
                        onClick={() => setHabitValue(habit.id, todayKey, value + 1)}
                        aria-label={`زيادة ${habit.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-surface text-muted transition-colors hover:bg-surface-2 hover:text-ink disabled:pointer-events-none disabled:opacity-35"
                      >
                        <Plus size={13} strokeWidth={1.5} />
                      </button>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* 4 — Sleep + daily note */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:mt-5 lg:grid-cols-2">
        <section
          aria-labelledby="quick-sleep-title"
          className="min-w-0 rounded-xl border border-line bg-surface"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
            <div className="flex items-center gap-2.5">
              <Moon size={17} strokeWidth={1.5} className="text-muted" />
              <h2 id="quick-sleep-title" className="text-[15px] font-semibold text-ink">
                النوم
              </h2>
            </div>
            <Link
              href="/sleep"
              className="text-[12px] font-medium text-accent-text underline-offset-4 transition-colors hover:underline"
            >
              التفاصيل
            </Link>
          </div>

          <div className="p-4 sm:p-5">
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-[11.5px] text-muted">وقت النوم</span>
                <input
                  type="time"
                  lang="en-GB"
                  dir="ltr"
                  value={sleepEntry?.bedtime ?? ""}
                  onChange={(event) => setSleep(todayKey, { bedtime: event.target.value })}
                  className="h-10 w-full rounded-lg border border-line bg-paper px-3 text-center text-[13px] tabular-nums text-ink transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[11.5px] text-muted">وقت الاستيقاظ</span>
                <input
                  type="time"
                  lang="en-GB"
                  dir="ltr"
                  value={sleepEntry?.wakeTime ?? ""}
                  onChange={(event) => setSleep(todayKey, { wakeTime: event.target.value })}
                  className="h-10 w-full rounded-lg border border-line bg-paper px-3 text-center text-[13px] tabular-nums text-ink transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                />
              </label>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-lg bg-paper px-3.5 py-2.5">
              <span className="text-[12px] text-muted">مجموع النوم</span>
              <span className="text-[13px] font-medium tabular-nums text-ink">
                {sleepHours !== null ? (
                  `${sleepHours.toFixed(1)} ساعة`
                ) : (
                  <span className="text-[12px] font-normal text-muted">أدخل الوقتين</span>
                )}
              </span>
            </div>

            <div className="mt-3.5 flex items-center justify-between gap-3">
              <span className="text-[12.5px] text-ink">هل نمت كفاية؟</span>
              <button
                type="button"
                role="switch"
                aria-checked={enoughSleep}
                onClick={() => setSleep(todayKey, { enough: !enoughSleep })}
                className="inline-flex items-center gap-2.5 rounded-lg text-[12px] text-muted transition-colors hover:text-ink"
              >
                <span>{enoughSleep ? "نعم، نمت كفاية" : "لم أنم كفاية"}</span>
                <span
                  aria-hidden="true"
                  className={`relative h-5 w-9 rounded-full border transition-colors duration-200 ${
                    enoughSleep
                      ? "border-accent-solid bg-accent-solid"
                      : "border-line-strong bg-empty"
                  }`}
                >
                  <span
                    className={`absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full transition-all duration-200 ${
                      enoughSleep
                        ? "left-[3px] bg-on-accent"
                        : "right-[3px] bg-surface"
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="quick-journal-title"
          className="min-w-0 rounded-xl border border-line bg-surface"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
            <div className="flex items-center gap-2.5">
              <NotebookPen size={17} strokeWidth={1.5} className="text-muted" />
              <h2 id="quick-journal-title" className="text-[15px] font-semibold text-ink">
                يومية قصيرة
              </h2>
            </div>
            <Link
              href="/journal"
              className="text-[12px] font-medium text-accent-text underline-offset-4 transition-colors hover:underline"
            >
              كل اليوميات
            </Link>
          </div>

          <div className="p-4 sm:p-5">
            <div className="flex items-start gap-2.5">
              <textarea
                rows={2}
                value={journalNote}
                onChange={(event) => setJournalNote(todayKey, event.target.value)}
                placeholder="موقف لطيف أو فكرة من يومك..."
                aria-label="ملاحظة اليوم"
                className="min-h-[80px] w-full resize-none rounded-lg border border-line bg-paper px-3.5 py-3 text-[13px] leading-7 text-ink transition-colors placeholder:text-faint focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
              <button
                type="button"
                onClick={() => toggleJournalStar(todayKey)}
                aria-pressed={starred}
                aria-label={
                  starred ? "إلغاء تمييز اليوم" : "تمييز اليوم ضمن أبرز أحداث الشهر"
                }
                title="أبرز أحداث الشهر"
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors duration-200 ${
                  starred
                    ? "border-warn/30 bg-warn-soft text-warn"
                    : "border-line bg-surface text-muted hover:bg-surface-2 hover:text-ink"
                }`}
              >
                <Star size={17} strokeWidth={1.5} fill={starred ? "currentColor" : "none"} />
              </button>
            </div>
            <p className="mt-2.5 flex items-start gap-1.5 text-[11.5px] leading-5 text-muted">
              {starred
                ? "هذه اللحظة ضمن أبرز أحداث الشهر."
                : "اضغط النجمة لتحفظ اللحظة ضمن أبرز أحداث الشهر."}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
