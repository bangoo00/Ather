"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { BrandMark } from "./BrandMark";
import { MAX_SUNNAH, PRAYER_STATUS_CYCLE, STORAGE_KEY } from "@/lib/constants";
import { getRecentMonthKeys, getTodayKey } from "@/lib/dates";
import { createSeedData } from "@/lib/seed";
import type {
  AppData,
  HabitDef,
  HabitInput,
  PrayerDay,
  PrayerName,
  PrayerStatus,
  SleepEntry,
} from "@/lib/types";

interface AppContextValue {
  data: AppData;
  hydrated: boolean;
  activeMonth: string;
  currentMonth: string;
  availableMonths: string[];
  setActiveMonth: (monthKey: string) => void;
  goPrevMonth: () => void;
  goNextMonth: () => void;
  canGoPrev: boolean;
  canGoNext: boolean;
  setPrayerStatus: (dateKey: string, prayer: PrayerName, status: PrayerStatus | null) => void;
  cyclePrayerStatus: (dateKey: string, prayer: PrayerName) => void;
  setSunnah: (dateKey: string, value: number) => void;
  stepSunnah: (dateKey: string, delta: number) => void;
  setHabitValue: (habitId: string, dateKey: string, value: number) => void;
  addHabit: (input: HabitInput) => void;
  archiveHabit: (habitId: string) => void;
  restoreHabit: (habitId: string) => void;
  setSleep: (dateKey: string, patch: Partial<SleepEntry>) => void;
  setJournalNote: (dateKey: string, note: string) => void;
  toggleJournalStar: (dateKey: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readStoredData(): AppData | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== 1) return null;
    if (
      !Array.isArray(parsed.habits) ||
      !isRecord(parsed.habitLogs) ||
      !isRecord(parsed.prayers) ||
      !isRecord(parsed.sunnah) ||
      !isRecord(parsed.sleep) ||
      !isRecord(parsed.journal)
    ) {
      return null;
    }
    return parsed as unknown as AppData;
  } catch {
    return null;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => createSeedData());
  const [hydrated, setHydrated] = useState(false);
  const initialDataRef = useRef(data);

  const [availableMonths] = useState<string[]>(() => getRecentMonthKeys(3));
  const [currentMonth] = useState<string>(() => availableMonths[0]);
  const [activeMonth, setActiveMonthState] = useState<string>(() => availableMonths[0]);

  useEffect(() => {
    const stored = readStoredData();
    if (stored) {
      setData(stored);
    } else {
      // Keep the deterministic seed created for this visit; the persist effect saves it below.
      setData(initialDataRef.current);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota or privacy-mode errors; the current session keeps working in memory.
    }
  }, [data, hydrated]);

  const setActiveMonth = useCallback(
    (monthKey: string) => {
      setActiveMonthState(availableMonths.includes(monthKey) ? monthKey : currentMonth);
    },
    [availableMonths, currentMonth],
  );

  const activeIndex = availableMonths.indexOf(activeMonth);
  const canGoPrev = activeIndex >= 0 && activeIndex < availableMonths.length - 1;
  const canGoNext = activeIndex > 0;

  const goPrevMonth = useCallback(() => {
    const index = availableMonths.indexOf(activeMonth);
    if (index >= 0 && index < availableMonths.length - 1) {
      setActiveMonthState(availableMonths[index + 1]);
    }
  }, [activeMonth, availableMonths]);

  const goNextMonth = useCallback(() => {
    const index = availableMonths.indexOf(activeMonth);
    if (index > 0) setActiveMonthState(availableMonths[index - 1]);
  }, [activeMonth, availableMonths]);

  const setPrayerStatus = useCallback(
    (dateKey: string, prayer: PrayerName, status: PrayerStatus | null) => {
      setData((previous) => {
        const day: PrayerDay = { ...(previous.prayers[dateKey] ?? {}) };
        if (status === null) delete day[prayer];
        else day[prayer] = status;
        return { ...previous, prayers: { ...previous.prayers, [dateKey]: day } };
      });
    },
    [],
  );

  const cyclePrayerStatus = useCallback((dateKey: string, prayer: PrayerName) => {
    setData((previous) => {
      const currentStatus = previous.prayers[dateKey]?.[prayer] ?? null;
      const currentIndex = PRAYER_STATUS_CYCLE.indexOf(currentStatus);
      const nextStatus = PRAYER_STATUS_CYCLE[(currentIndex + 1) % PRAYER_STATUS_CYCLE.length];
      const day: PrayerDay = { ...(previous.prayers[dateKey] ?? {}) };
      if (nextStatus === null) delete day[prayer];
      else day[prayer] = nextStatus;
      return { ...previous, prayers: { ...previous.prayers, [dateKey]: day } };
    });
  }, []);

  const setSunnah = useCallback((dateKey: string, value: number) => {
    setData((previous) => {
      const next = Math.max(0, Math.min(MAX_SUNNAH, Math.round(value)));
      return { ...previous, sunnah: { ...previous.sunnah, [dateKey]: next } };
    });
  }, []);

  const stepSunnah = useCallback((dateKey: string, delta: number) => {
    setData((previous) => {
      const currentValue = previous.sunnah[dateKey] ?? 0;
      const next = Math.max(0, Math.min(MAX_SUNNAH, currentValue + delta));
      if (next === currentValue) return previous;
      return { ...previous, sunnah: { ...previous.sunnah, [dateKey]: next } };
    });
  }, []);

  const setHabitValue = useCallback((habitId: string, dateKey: string, value: number) => {
    setData((previous) => {
      const habit = previous.habits.find((item) => item.id === habitId);
      if (!habit) return previous;
      const nextValue = Math.max(0, Math.min(habit.target, Math.round(value)));
      const logs = { ...(previous.habitLogs[habitId] ?? {}) };
      if (nextValue === 0) delete logs[dateKey];
      else logs[dateKey] = nextValue;
      return { ...previous, habitLogs: { ...previous.habitLogs, [habitId]: logs } };
    });
  }, []);

  const addHabit = useCallback((input: HabitInput) => {
    const name = input.name.trim();
    if (!name) return;
    const target =
      input.type === "boolean"
        ? 1
        : Math.max(1, Math.min(999, Math.round(Number.isFinite(input.target) ? input.target : 1)));
    const habit: HabitDef = {
      id: `habit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      type: input.type,
      target,
      frequency: input.frequency,
      pinned: false,
      createdAt: getTodayKey(),
      archivedAt: null,
    };
    setData((previous) => ({
      ...previous,
      habits: [...previous.habits, habit],
      habitLogs: { ...previous.habitLogs, [habit.id]: {} },
    }));
  }, []);

  const archiveHabit = useCallback((habitId: string) => {
    const archivedAt = getTodayKey();
    setData((previous) => ({
      ...previous,
      habits: previous.habits.map((habit) =>
        habit.id === habitId && !habit.pinned && habit.archivedAt === null
          ? { ...habit, archivedAt }
          : habit,
      ),
    }));
  }, []);

  const restoreHabit = useCallback((habitId: string) => {
    setData((previous) => ({
      ...previous,
      habits: previous.habits.map((habit) =>
        habit.id === habitId && !habit.pinned ? { ...habit, archivedAt: null } : habit,
      ),
    }));
  }, []);

  const setSleep = useCallback((dateKey: string, patch: Partial<SleepEntry>) => {
    setData((previous) => {
      const base: SleepEntry = previous.sleep[dateKey] ?? {
        bedtime: "",
        wakeTime: "",
        enough: false,
      };
      return {
        ...previous,
        sleep: { ...previous.sleep, [dateKey]: { ...base, ...patch } },
      };
    });
  }, []);

  const setJournalNote = useCallback((dateKey: string, note: string) => {
    setData((previous) => {
      const existing = previous.journal[dateKey] ?? { note: "", starred: false };
      const next = { ...existing, note };
      const journal = { ...previous.journal };
      if (next.note.length === 0 && !next.starred) delete journal[dateKey];
      else journal[dateKey] = next;
      return { ...previous, journal };
    });
  }, []);

  const toggleJournalStar = useCallback((dateKey: string) => {
    setData((previous) => {
      const existing = previous.journal[dateKey] ?? { note: "", starred: false };
      const next = { ...existing, starred: !existing.starred };
      const journal = { ...previous.journal };
      if (next.note.length === 0 && !next.starred) delete journal[dateKey];
      else journal[dateKey] = next;
      return { ...previous, journal };
    });
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      data,
      hydrated,
      activeMonth,
      currentMonth,
      availableMonths,
      setActiveMonth,
      goPrevMonth,
      goNextMonth,
      canGoPrev,
      canGoNext,
      setPrayerStatus,
      cyclePrayerStatus,
      setSunnah,
      stepSunnah,
      setHabitValue,
      addHabit,
      archiveHabit,
      restoreHabit,
      setSleep,
      setJournalNote,
      toggleJournalStar,
    }),
    [
      data,
      hydrated,
      activeMonth,
      currentMonth,
      availableMonths,
      setActiveMonth,
      goPrevMonth,
      goNextMonth,
      canGoPrev,
      canGoNext,
      setPrayerStatus,
      cyclePrayerStatus,
      setSunnah,
      stepSunnah,
      setHabitValue,
      addHabit,
      archiveHabit,
      restoreHabit,
      setSleep,
      setJournalNote,
      toggleJournalStar,
    ],
  );

  if (!hydrated) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-paper px-6"
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <div className="flex flex-col items-center gap-4">
          <BrandMark size="lg" />
          <p className="text-[13px] text-muted">جارٍ ترتيب يومك بهدوء…</p>
        </div>
      </div>
    );
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
