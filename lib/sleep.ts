import { pad2 } from "./dates";

/** Parse "HH:MM" into minutes since midnight. Returns null for empty/invalid values. */
export function timeToMinutes(value: string): number | null {
  if (!value) return null;
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function minutesToTime(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  return `${pad2(Math.floor(normalized / 60))}:${pad2(normalized % 60)}`;
}

/**
 * Hours between bedtime and wake-up, crossing midnight when needed and rounded to 0.1.
 * Returns null until both times are valid.
 */
export function calculateSleepHours(bedtime: string, wakeTime: string): number | null {
  const bed = timeToMinutes(bedtime);
  const wake = timeToMinutes(wakeTime);
  if (bed === null || wake === null) return null;
  let diff = wake - bed;
  if (diff < 0) diff += 1440;
  return Math.round((diff / 60) * 10) / 10;
}

export function formatClock(value: string | undefined): string {
  return value ? value : "—";
}

export function formatHours(hours: number | null): string {
  if (hours === null) return "—";
  return `${hours.toFixed(1)} س`;
}
