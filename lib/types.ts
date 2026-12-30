export type PrayerName = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";

export type PrayerStatus = "ontime" | "late" | "qada";

export type HabitTrackingType = "boolean" | "numeric";

export type HabitFrequency = "daily" | "weekdays" | "weekends";

export interface HabitDef {
  id: string;
  name: string;
  type: HabitTrackingType;
  /** Required daily value for numeric habits. Always 1 for boolean habits. */
  target: number;
  frequency: HabitFrequency;
  pinned: boolean;
  /** Date key (YYYY-MM-DD) when the habit starts. */
  createdAt: string;
  /** Date key when archived, or null when active. Archived habits stay in the data. */
  archivedAt: string | null;
}

export interface HabitInput {
  name: string;
  type: HabitTrackingType;
  target: number;
  frequency: HabitFrequency;
}

export interface SleepEntry {
  /** 24-hour time, or an empty string when not chosen yet. */
  bedtime: string;
  wakeTime: string;
  enough: boolean;
}

export interface JournalEntry {
  note: string;
  starred: boolean;
}

export type PrayerDay = Partial<Record<PrayerName, PrayerStatus>>;

export interface AppData {
  version: 1;
  habits: HabitDef[];
  /** habitId -> dateKey -> numeric value (boolean habits use 0 or 1). */
  habitLogs: Record<string, Record<string, number>>;
  /** dateKey -> prayer statuses logged that day. */
  prayers: Record<string, PrayerDay>;
  /** dateKey -> total rawatib rakats. */
  sunnah: Record<string, number>;
  /** dateKey -> sleep entry. */
  sleep: Record<string, SleepEntry>;
  /** dateKey -> journal entry. */
  journal: Record<string, JournalEntry>;
}

export interface SleepNight {
  date: string;
  bedtime: string;
  wakeTime: string;
  hours: number;
  enough: boolean;
}
