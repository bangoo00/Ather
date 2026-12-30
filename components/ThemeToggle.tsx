"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { THEME_KEY } from "@/lib/constants";

type Theme = "light" | "dark";

const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getThemeSnapshot(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function setTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage can be unavailable in private browsing; the theme still applies for this visit.
  }
  listeners.forEach((listener) => listener());
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const theme = useSyncExternalStore<Theme>(subscribe, getThemeSnapshot, () => "light");
  const dark = theme === "dark";

  const toggle = () => setTheme(dark ? "light" : "dark");

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-label={dark ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الداكن"}
        title={dark ? "الوضع الفاتح" : "الوضع الداكن"}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink"
      >
        {dark ? <Sun size={17} strokeWidth={1.5} /> : <Moon size={17} strokeWidth={1.5} />}
      </button>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      onClick={toggle}
      className="flex w-full items-center justify-between gap-3 rounded-lg border border-line bg-surface px-3 py-2.5 text-[12.5px] text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink"
    >
      <span className="flex items-center gap-2.5">
        {dark ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
        <span>الوضع الداكن</span>
      </span>
      <span
        aria-hidden="true"
        className={`relative h-[18px] w-8 rounded-full border transition-colors duration-200 ${
          dark ? "border-accent-solid bg-accent-solid" : "border-line-strong bg-empty"
        }`}
      >
        <span
          className={`absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full transition-all duration-200 ${
            dark ? "left-[3px] bg-on-accent" : "right-[3px] bg-surface"
          }`}
        />
      </span>
    </button>
  );
}
