import {
  KEYSTONE_HABIT_ID,
  KEYSTONE_HABIT_NAME,
  MOVE_HABIT_ID,
  PRAYER_NAMES,
  READING_HABIT_ID,
  SADAQAH_HABIT_ID,
} from "./constants";
import {
  addDays,
  dateKeyForDay,
  daysInMonthKey,
  fromDateKey,
  getRecentMonthKeys,
  getTodayKey,
  isHabitScheduled,
  monthKeyOf,
  shiftMonth,
} from "./dates";
import { minutesToTime } from "./sleep";
import type {
  AppData,
  HabitDef,
  JournalEntry,
  PrayerDay,
  PrayerName,
  PrayerStatus,
  SleepEntry,
} from "./types";

const PRAYER_BASE_ON_TIME: Record<PrayerName, number> = {
  fajr: 0.7,
  dhuhr: 0.84,
  asr: 0.8,
  maghrib: 0.87,
  isha: 0.78,
};

const SUNNAH_OPTIONS = [12, 12, 12, 10, 10, 8, 6, 4, 0, 12];

const JOURNAL_NOTES = [
  "مشي قصير بعد العصر، والهواء كان ألطف من أمس.",
  "قهوة الصباح مع كتاب قبل أن يبدأ الضجيج.",
  "اتصال طويل مع أمي، ضحكنا حتى تعبت.",
  "أنجزت أصعب مهمة في بداية اليوم، فارتاح المساء.",
  "مطر خفيف على النافذة، وقرأت عشر صفحات بهدوء.",
  "اعتذرت بهدوء، وكان الأمر أسهل مما ظننت.",
  "صلاة الفجر في المسجد، ثم عودة إلى البيت على مهل.",
  "طبخت شيئًا جديدًا، ونجح من المحاولة الأولى.",
  "رسالة لطيفة من صديق قديم غيّرت مزاج اليوم.",
  "جلست عشر دقائق بلا هاتف، وأنصت فقط.",
  "رتبت المكتب، فبدا اليوم أخف.",
  "شاي بالنعناع بعد العشاء وحديث قصير مع العائلة.",
  "قرأت صفحتين من دفتر قديم، فابتسمت.",
  "خرجت قبل شروق الشمس، وكان الطريق هادئًا تمامًا.",
  "ساعدت زميلًا في مهمة صعبة، وشعرت بخفة غريبة.",
  "يوم بسيط بلا أحداث كبيرة، وهذا جيد.",
  "أكملت وردي قبل أن تبدأ المشاغل.",
  "زرعت نبتة صغيرة قرب النافذة.",
  "مكالمة عمل انتهت بسرعة، فحفظت لنفسي نصف ساعة.",
  "كتبت ثلاث صفحات في اليوميات، ثم أغلقت الدفتر.",
  "غروب بلون نحاسي، توقفت عنده قليلًا.",
  "نمنا مبكرًا، واستيقظت قبل المنبه.",
  "قرأت لأولادي قصة قصيرة قبل النوم.",
  "اكتفيت بما أنجزته اليوم، ولم أطارد المزيد.",
  "غداء بسيط مع أخي، وضحك على تفاصيل صغيرة.",
  "أعدت ترتيب أولويات الأسبوع في ورقة واحدة.",
  "ساعدت جارًا في حمل أكياسه، فدعا لي.",
  "ليل صافٍ ونجوم قليلة، وتأملت من الشرفة.",
];

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffledIndices(length: number, rng: () => number): number[] {
  const order = Array.from({ length }, (_, index) => index);
  for (let index = length - 1; index > 0; index -= 1) {
    const swapWith = Math.floor(rng() * (index + 1));
    [order[index], order[swapWith]] = [order[swapWith], order[index]];
  }
  return order;
}

/**
 * Builds calm, realistic sample data for the current month and the two months before it.
 * Data is deterministic per month, so it is identical on the server and in the browser.
 */
export function createSeedData(): AppData {
  const todayKey = getTodayKey();
  const today = fromDateKey(todayKey);
  const currentMonth = monthKeyOf(today);
  const oldestMonth = shiftMonth(currentMonth, -2);
  const previousMonth = shiftMonth(currentMonth, -1);

  const habits: HabitDef[] = [
    {
      id: KEYSTONE_HABIT_ID,
      name: KEYSTONE_HABIT_NAME,
      type: "boolean",
      target: 1,
      frequency: "daily",
      pinned: true,
      createdAt: dateKeyForDay(oldestMonth, 1),
      archivedAt: null,
    },
    {
      id: READING_HABIT_ID,
      name: "قراءة يومية",
      type: "numeric",
      target: 10,
      frequency: "daily",
      pinned: false,
      createdAt: dateKeyForDay(oldestMonth, 1),
      archivedAt: null,
    },
    {
      id: MOVE_HABIT_ID,
      name: "رياضة خفيفة",
      type: "boolean",
      target: 1,
      frequency: "weekdays",
      pinned: false,
      createdAt: dateKeyForDay(previousMonth, 1),
      archivedAt: null,
    },
    {
      id: SADAQAH_HABIT_ID,
      name: "صدقة يومية",
      type: "boolean",
      target: 1,
      frequency: "daily",
      pinned: false,
      createdAt: dateKeyForDay(oldestMonth, 1),
      archivedAt: null,
    },
  ];

  const habitLogs: Record<string, Record<string, number>> = {};
  for (const habit of habits) habitLogs[habit.id] = {};

  const prayers: Record<string, PrayerDay> = {};
  const sunnah: Record<string, number> = {};
  const sleep: Record<string, SleepEntry> = {};
  const journal: Record<string, JournalEntry> = {};

  // The last 12 days before today are complete for the keystone habit, so the
  // dashboard begins with a 12-day streak. The day before that block breaks it.
  const streakStart = addDays(todayKey, -12);
  const streakEnd = addDays(todayKey, -1);
  const streakReset = addDays(todayKey, -13);

  const months = getRecentMonthKeys(3, today);

  months.forEach((monthKey, monthIndex) => {
    const offset = -monthIndex; // 0 = current month, -1 = previous, -2 = oldest
    const boost = offset === 0 ? 0.05 : offset === -1 ? 0 : -0.03;
    const totalDays = daysInMonthKey(monthKey);
    const isCurrentMonth = monthKey === currentMonth;
    const seededDays = isCurrentMonth ? today.getDate() - 1 : totalDays;

    const prayerRng = mulberry32(hashSeed(`prayers:${monthKey}:v2`));
    const sunnahRng = mulberry32(hashSeed(`sunnah:${monthKey}:v2`));
    const sleepRng = mulberry32(hashSeed(`sleep:${monthKey}:v2`));
    const journalRng = mulberry32(hashSeed(`journal:${monthKey}:v2`));
    const noteOrder = shuffledIndices(
      JOURNAL_NOTES.length,
      mulberry32(hashSeed(`journal-order:${monthKey}:v2`)),
    );
    let noteCursor = 0;

    for (let day = 1; day <= seededDays; day += 1) {
      const dateKey = dateKeyForDay(monthKey, day);

      const dayPrayers: PrayerDay = {};
      for (const prayer of PRAYER_NAMES) {
        const roll = prayerRng();
        const onTime = Math.min(0.96, Math.max(0.1, PRAYER_BASE_ON_TIME[prayer] + boost));
        const status: PrayerStatus =
          roll < onTime ? "ontime" : roll < onTime + (1 - onTime) * 0.64 ? "late" : "qada";
        dayPrayers[prayer] = status;
      }
      prayers[dateKey] = dayPrayers;

      sunnah[dateKey] = SUNNAH_OPTIONS[Math.floor(sunnahRng() * SUNNAH_OPTIONS.length)];

      // Sleep correlates with Fajr: on-time Fajr days get longer, earlier sleep.
      const skipSleep = sleepRng() < 0.06;
      const sleepRoll = sleepRng();
      const wakeRoll = sleepRng();
      sleepRng(); // keep the RNG sequence stable as the month grows
      if (!skipSleep) {
        const fajrOnTime = dayPrayers.fajr === "ontime";
        const rawHours = fajrOnTime ? 7.5 + sleepRoll * 0.8 : 6.1 + sleepRoll * 0.8;
        const hours = Math.round(rawHours * 10) / 10;
        const wakeMinutes = fajrOnTime
          ? 6 * 60 + Math.floor(wakeRoll * 45)
          : 6 * 60 + 20 + Math.floor(wakeRoll * 55);
        const bedtimeMinutes = wakeMinutes - Math.round(hours * 60);
        sleep[dateKey] = {
          bedtime: minutesToTime(bedtimeMinutes),
          wakeTime: minutesToTime(wakeMinutes),
          enough: hours >= 7.5,
        };
      }

      const hasNote = journalRng() < 0.62;
      const starRoll = journalRng();
      if (hasNote) {
        const note = JOURNAL_NOTES[noteOrder[noteCursor % noteOrder.length]];
        noteCursor += 1;
        journal[dateKey] = { note, starred: starRoll < 0.3 };
      }
    }

    for (const habit of habits) {
      const rng = mulberry32(hashSeed(`habit:${habit.id}:${monthKey}:v2`));
      const logs = habitLogs[habit.id];
      const creationMonth = monthKeyOf(fromDateKey(habit.createdAt));
      if (creationMonth > monthKey) continue;

      let completeProbability: number;
      switch (habit.id) {
        case KEYSTONE_HABIT_ID:
          completeProbability = offset === 0 ? 0.72 : offset === -1 ? 0.8 : 0.64;
          break;
        case READING_HABIT_ID:
          completeProbability = offset === 0 ? 0.74 : offset === -1 ? 0.68 : 0.6;
          break;
        case MOVE_HABIT_ID:
          completeProbability = offset === 0 ? 0.74 : 0.64;
          break;
        default:
          completeProbability = offset === 0 ? 0.7 : offset === -1 ? 0.62 : 0.54;
      }

      for (let day = 1; day <= seededDays; day += 1) {
        const roll = rng();
        const secondRoll = rng();
        const dateKey = dateKeyForDay(monthKey, day);
        if (dateKey < habit.createdAt) continue;
        if (!isHabitScheduled(habit, dateKey)) continue;

        if (habit.id === KEYSTONE_HABIT_ID) {
          let complete: boolean;
          if (dateKey >= streakStart && dateKey <= streakEnd) {
            complete = true;
          } else if (dateKey === streakReset) {
            complete = false;
          } else {
            complete = roll < completeProbability;
          }
          if (complete) logs[dateKey] = 1;
          continue;
        }

        if (habit.type === "numeric") {
          if (roll < completeProbability) {
            logs[dateKey] = habit.target + (secondRoll < 0.2 ? 1 : 0);
          } else {
            const partial = Math.min(habit.target - 1, Math.floor(secondRoll * habit.target));
            if (partial > 0) logs[dateKey] = partial;
          }
          continue;
        }

        if (roll < completeProbability) logs[dateKey] = 1;
      }
    }
  });

  // Today starts almost clean: only Fajr is already logged, so the user can
  // finish the rest of the daily routine in a few taps.
  prayers[todayKey] = { fajr: "ontime" };
  sunnah[todayKey] = 0;

  return {
    version: 1,
    habits,
    habitLogs,
    prayers,
    sunnah,
    sleep,
    journal,
  };
}
