import { FREQUENCY_LABELS, PRAYER_LABELS, PRAYER_NAMES } from "./constants";
import {
  addDays,
  dateKeyForDay,
  daysInMonthKey,
  fromDateKey,
  getTodayKey,
  isHabitScheduled,
  monthDayKeys,
  monthOfDateKey,
} from "./dates";
import { average } from "./format";
import { calculateSleepHours } from "./sleep";
import type {
  AppData,
  HabitDef,
  HabitFrequency,
  PrayerName,
  PrayerStatus,
} from "./types";

export interface HabitMonthStats {
  scheduled: number;
  completed: number;
  rate: number | null;
}

export interface PrayerKpis {
  logged: number;
  onTime: number;
  rate: number | null;
  best: {
    prayer: PrayerName;
    label: string;
    rate: number;
    onTime: number;
    logged: number;
  } | null;
  byPrayer: Record<
    PrayerName,
    {
      logged: number;
      onTime: number;
      late: number;
      qada: number;
      rate: number | null;
    }
  >;
}

export interface SleepRow {
  date: string;
  bedtime: string;
  wakeTime: string;
  hours: number | null;
  enough: boolean;
}

export interface SleepSummary {
  entries: number;
  timed: number;
  avgHours: number | null;
  enoughNights: number;
  enoughRate: number | null;
}

export interface FajrSleepCorrelation {
  onTimeAvg: number | null;
  onTimeNights: number;
  otherAvg: number | null;
  otherNights: number;
  difference: number | null;
}

export interface MonthMetrics {
  monthKey: string;
  elapsedDays: number;
  totalDays: number;
  prayers: PrayerKpis;
  sunnahTotal: number;
  sunnahDailyAvg: number | null;
  habits: HabitMonthStats;
  sleep: SleepSummary;
  journalEntries: number;
  starredDays: number;
  fajrSleep: FajrSleepCorrelation;
}

export function getElapsedDays(monthKey: string, todayKey: string = getTodayKey()): number {
  const currentMonth = monthOfDateKey(todayKey);
  if (monthKey < currentMonth) return daysInMonthKey(monthKey);
  if (monthKey === currentMonth) return fromDateKey(todayKey).getDate();
  return 0;
}

export function getHabitValue(data: AppData, habitId: string, dateKey: string): number {
  return data.habitLogs[habitId]?.[dateKey] ?? 0;
}

export function isHabitComplete(habit: HabitDef, value: number): boolean {
  return value >= habit.target;
}

export function getTodayProgress(
  data: AppData,
  todayKey: string = getTodayKey(),
): { completed: number; total: number; percent: number } {
  const activeHabits = data.habits.filter(
    (habit) =>
      habit.archivedAt === null &&
      habit.createdAt <= todayKey &&
      isHabitScheduled(habit, todayKey),
  );

  const total = PRAYER_NAMES.length + 1 + activeHabits.length + 2;
  let completed = 0;

  const todayPrayers = data.prayers[todayKey] ?? {};
  for (const prayer of PRAYER_NAMES) {
    if (todayPrayers[prayer]) completed += 1;
  }
  if ((data.sunnah[todayKey] ?? 0) > 0) completed += 1;

  for (const habit of activeHabits) {
    if (isHabitComplete(habit, getHabitValue(data, habit.id, todayKey))) completed += 1;
  }

  if (data.sleep[todayKey]) completed += 1;
  if ((data.journal[todayKey]?.note ?? "").trim().length > 0) completed += 1;

  return {
    completed,
    total,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
}

export function getKeystoneHabit(data: AppData): HabitDef | null {
  return data.habits.find((habit) => habit.pinned) ?? data.habits[0] ?? null;
}

export function getHabitsForMonth(data: AppData, monthKey: string): HabitDef[] {
  return data.habits
    .filter((habit) => {
      const createdMonth = monthOfDateKey(habit.createdAt);
      if (createdMonth > monthKey) return false;
      if (habit.archivedAt === null) return true;
      return monthOfDateKey(habit.archivedAt) > monthKey;
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));
}

export function getArchivedHabits(data: AppData): HabitDef[] {
  return data.habits.filter((habit) => habit.archivedAt !== null && !habit.pinned);
}

export function getKeystoneStreak(data: AppData, todayKey: string = getTodayKey()): number {
  const habit = getKeystoneHabit(data);
  if (!habit) return 0;

  const done = (dateKey: string) =>
    isHabitComplete(habit, getHabitValue(data, habit.id, dateKey));

  let cursor = todayKey;
  if (!done(cursor)) cursor = addDays(cursor, -1);

  let streak = 0;
  while (done(cursor) && streak < 3660) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function getPrayerKpis(data: AppData, monthKey: string): PrayerKpis {
  const byPrayer = {} as PrayerKpis["byPrayer"];
  for (const prayer of PRAYER_NAMES) {
    byPrayer[prayer] = { logged: 0, onTime: 0, late: 0, qada: 0, rate: null };
  }

  for (const dateKey of monthDayKeys(monthKey)) {
    const day = data.prayers[dateKey];
    if (!day) continue;
    for (const prayer of PRAYER_NAMES) {
      const status: PrayerStatus | undefined = day[prayer];
      if (!status) continue;
      const row = byPrayer[prayer];
      row.logged += 1;
      if (status === "ontime") {
        row.onTime += 1;
      } else if (status === "late") {
        row.late += 1;
      } else {
        row.qada += 1;
      }
    }
  }

  let logged = 0;
  let onTime = 0;
  let best: PrayerKpis["best"] = null;

  for (const prayer of PRAYER_NAMES) {
    const row = byPrayer[prayer];
    row.rate = row.logged > 0 ? row.onTime / row.logged : null;
    logged += row.logged;
    onTime += row.onTime;
    if (row.rate !== null && (best === null || row.rate > best.rate)) {
      best = {
        prayer,
        label: PRAYER_LABELS[prayer],
        rate: row.rate,
        onTime: row.onTime,
        logged: row.logged,
      };
    }
  }

  return {
    logged,
    onTime,
    rate: logged > 0 ? onTime / logged : null,
    best,
    byPrayer,
  };
}

export function getSunnahTotal(data: AppData, monthKey: string): number {
  return monthDayKeys(monthKey).reduce((sum, dateKey) => sum + (data.sunnah[dateKey] ?? 0), 0);
}

export function getHabitMonthStats(
  data: AppData,
  monthKey: string,
  todayKey: string = getTodayKey(),
): HabitMonthStats {
  const elapsed = getElapsedDays(monthKey, todayKey);
  let scheduled = 0;
  let completed = 0;

  for (const habit of data.habits) {
    for (let day = 1; day <= elapsed; day += 1) {
      const dateKey = dateKeyForDay(monthKey, day);
      if (dateKey < habit.createdAt) continue;
      if (habit.archivedAt !== null && dateKey >= habit.archivedAt) continue;
      if (!isHabitScheduled(habit, dateKey)) continue;
      scheduled += 1;
      if (isHabitComplete(habit, getHabitValue(data, habit.id, dateKey))) completed += 1;
    }
  }

  return { scheduled, completed, rate: scheduled > 0 ? completed / scheduled : null };
}

export function getSleepRows(data: AppData, monthKey: string): SleepRow[] {
  const rows: SleepRow[] = [];
  for (const dateKey of monthDayKeys(monthKey)) {
    const entry = data.sleep[dateKey];
    if (!entry) continue;
    rows.push({
      date: dateKey,
      bedtime: entry.bedtime,
      wakeTime: entry.wakeTime,
      hours: calculateSleepHours(entry.bedtime, entry.wakeTime),
      enough: entry.enough,
    });
  }
  return rows;
}

export function getSleepSummary(rows: SleepRow[]): SleepSummary {
  const timedHours = rows
    .map((row) => row.hours)
    .filter((hours): hours is number => hours !== null);
  const enoughNights = rows.filter((row) => row.enough).length;
  return {
    entries: rows.length,
    timed: timedHours.length,
    avgHours: average(timedHours),
    enoughNights,
    enoughRate: rows.length > 0 ? enoughNights / rows.length : null,
  };
}

export function getFajrSleepCorrelation(data: AppData, monthKey: string): FajrSleepCorrelation {
  const onTimeHours: number[] = [];
  const otherHours: number[] = [];

  for (const dateKey of monthDayKeys(monthKey)) {
    const entry = data.sleep[dateKey];
    const fajr = data.prayers[dateKey]?.fajr;
    if (!entry || !fajr) continue;
    const hours = calculateSleepHours(entry.bedtime, entry.wakeTime);
    if (hours === null) continue;
    if (fajr === "ontime") onTimeHours.push(hours);
    else otherHours.push(hours);
  }

  const onTimeAvg = average(onTimeHours);
  const otherAvg = average(otherHours);
  return {
    onTimeAvg,
    onTimeNights: onTimeHours.length,
    otherAvg,
    otherNights: otherHours.length,
    difference: onTimeAvg !== null && otherAvg !== null ? onTimeAvg - otherAvg : null,
  };
}

export function getMonthMetrics(
  data: AppData,
  monthKey: string,
  todayKey: string = getTodayKey(),
): MonthMetrics {
  const elapsedDays = getElapsedDays(monthKey, todayKey);
  const prayers = getPrayerKpis(data, monthKey);
  const sunnahTotal = getSunnahTotal(data, monthKey);
  const sleepRows = getSleepRows(data, monthKey);
  const journalEntries = monthDayKeys(monthKey).filter((dateKey) =>
    Boolean(data.journal[dateKey]?.note.trim()),
  ).length;
  const starredDays = monthDayKeys(monthKey).filter(
    (dateKey) => data.journal[dateKey]?.starred,
  ).length;

  return {
    monthKey,
    elapsedDays,
    totalDays: daysInMonthKey(monthKey),
    prayers,
    sunnahTotal,
    sunnahDailyAvg: elapsedDays > 0 ? sunnahTotal / elapsedDays : null,
    habits: getHabitMonthStats(data, monthKey, todayKey),
    sleep: getSleepSummary(sleepRows),
    journalEntries,
    starredDays,
    fajrSleep: getFajrSleepCorrelation(data, monthKey),
  };
}

export function frequencyLabel(frequency: HabitFrequency): string {
  return FREQUENCY_LABELS[frequency];
}

/** Compare a current value against the previous month as a relative percent change. */
export function relativeDelta(current: number | null, previous: number | null): number | null {
  if (current === null || previous === null) return null;
  if (Math.abs(previous) < 0.00001) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

