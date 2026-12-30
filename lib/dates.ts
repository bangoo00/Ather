import type { HabitDef } from "./types";

export const AR_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
] as const;

/** Indexed by Date#getDay(): 0 is Sunday. */
export const AR_WEEKDAYS = [
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
] as const;

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** The planner follows Arabia Standard Time so "today" is stable for its Arabic audience. */
export const APP_TIME_ZONE = "Asia/Riyadh";

const dateKeyInAppZone = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const hourInAppZone = new Intl.DateTimeFormat("en-GB", {
  timeZone: APP_TIME_ZONE,
  hour: "2-digit",
  hourCycle: "h23",
});

export function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function monthKeyOf(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;
}

export function fromDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function getTodayKey(): string {
  const parts = dateKeyInAppZone.formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value ?? "2026";
  const month = parts.find((part) => part.type === "month")?.value ?? "01";
  const day = parts.find((part) => part.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function getCurrentHour(): number {
  const hour = hourInAppZone.formatToParts(new Date()).find((part) => part.type === "hour")?.value;
  const parsed = Number(hour);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function monthOfDateKey(dateKey: string): string {
  return dateKey.slice(0, 7);
}

export function monthKeyFromParts(year: number, month: number): string {
  return `${year}-${pad2(month)}`;
}

export function parseMonthKey(monthKey: string): { year: number; month: number } {
  const [year, month] = monthKey.split("-").map(Number);
  return { year, month };
}

export function shiftMonth(monthKey: string, delta: number): string {
  const { year, month } = parseMonthKey(monthKey);
  const date = new Date(year, month - 1 + delta, 1);
  return monthKeyOf(date);
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function daysInMonthKey(monthKey: string): number {
  const { year, month } = parseMonthKey(monthKey);
  return daysInMonth(year, month);
}

export function dateKeyForDay(monthKey: string, day: number): string {
  const { year, month } = parseMonthKey(monthKey);
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

export function monthDayKeys(monthKey: string): string[] {
  const total = daysInMonthKey(monthKey);
  return Array.from({ length: total }, (_, index) => dateKeyForDay(monthKey, index + 1));
}

export function addDays(dateKey: string, delta: number): string {
  const date = fromDateKey(dateKey);
  date.setDate(date.getDate() + delta);
  return toDateKey(date);
}

export function getRecentMonthKeys(count: number, from?: Date): string[] {
  const current = from ? monthKeyOf(from) : getTodayKey().slice(0, 7);
  return Array.from({ length: count }, (_, index) => shiftMonth(current, -index));
}

export function formatMonthLabel(monthKey: string): string {
  const { year, month } = parseMonthKey(monthKey);
  return `${AR_MONTHS[month - 1]} ${year}`;
}

export function weekdayName(dateKey: string): string {
  return AR_WEEKDAYS[fromDateKey(dateKey).getDay()];
}

export function formatDayMonth(dateKey: string): string {
  const date = fromDateKey(dateKey);
  return `${date.getDate()} ${AR_MONTHS[date.getMonth()]}`;
}

export function formatFullDate(dateKey: string): string {
  const date = fromDateKey(dateKey);
  return `${AR_WEEKDAYS[date.getDay()]}، ${date.getDate()} ${AR_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** Friday and Saturday are treated as the weekend. Sunday–Thursday are workdays. */
export function isWeekend(dateKey: string): boolean {
  const day = fromDateKey(dateKey).getDay();
  return day === 5 || day === 6;
}

export function isHabitScheduled(habit: Pick<HabitDef, "frequency">, dateKey: string): boolean {
  if (habit.frequency === "daily") return true;
  const weekend = isWeekend(dateKey);
  return habit.frequency === "weekends" ? weekend : !weekend;
}

/** Um al-Qura Hijri date with Latin digits, e.g. "21 رجب 1448 هـ". */
export function formatHijriDate(date: Date = new Date()): string {
  try {
    const formatter = new Intl.DateTimeFormat("ar-u-ca-islamic-umalqura", {
      timeZone: APP_TIME_ZONE,
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    return formatter
      .format(date)
      .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)));
  } catch {
    return "";
  }
}
