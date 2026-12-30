import type {
  HabitFrequency,
  HabitTrackingType,
  PrayerName,
  PrayerStatus,
} from "./types";

export const STORAGE_KEY = "athar:data:v1";
export const THEME_KEY = "athar-theme";

export const PRAYER_NAMES: PrayerName[] = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

export const PRAYER_LABELS: Record<PrayerName, string> = {
  fajr: "الفجر",
  dhuhr: "الظهر",
  asr: "العصر",
  maghrib: "المغرب",
  isha: "العشاء",
};

export const PRAYER_STATUS_LABELS: Record<PrayerStatus, string> = {
  ontime: "في وقتها",
  late: "متأخرة",
  qada: "قضاء",
};

/** Clicking a prayer cell moves through this cycle. null means "not logged". */
export const PRAYER_STATUS_CYCLE: Array<PrayerStatus | null> = [null, "ontime", "late", "qada"];

export const FREQUENCY_LABELS: Record<HabitFrequency, string> = {
  daily: "يوميًا",
  weekdays: "أيام العمل",
  weekends: "عطلة نهاية الأسبوع",
};

export const FREQUENCY_HINTS: Record<HabitFrequency, string> = {
  daily: "كل أيام الأسبوع",
  weekdays: "من الأحد إلى الخميس",
  weekends: "الجمعة والسبت",
};

export const TRACKING_LABELS: Record<HabitTrackingType, string> = {
  boolean: "نعم / لا",
  numeric: "رقمي",
};

export const KEYSTONE_HABIT_NAME = "وردك اليومي";
export const KEYSTONE_SUBTITLE = "أعظم عادة لك";

export const MAX_SUNNAH = 20;
export const SUNNAH_STEP = 2;

export const KEYSTONE_HABIT_ID = "keystone";
export const READING_HABIT_ID = "read";
export const MOVE_HABIT_ID = "move";
export const SADAQAH_HABIT_ID = "sadaqah";
