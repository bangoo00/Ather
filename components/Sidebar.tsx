"use client";

import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLockup } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";
import { formatFullDate, formatHijriDate, getTodayKey } from "@/lib/dates";
import { NAV_ITEMS } from "@/lib/nav";

export function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const todayKey = getTodayKey();

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="px-5 pb-5 pt-6">
        <BrandLockup />
        <div className="mt-6 border-y border-line py-3.5">
          <p className="flex items-center gap-1.5 text-[10.5px] font-medium text-faint">
            <CalendarDays size={13} strokeWidth={1.5} />
            اليوم
          </p>
          <p className="mt-1.5 text-[12.5px] font-medium leading-5 tabular-nums text-ink">
            {formatFullDate(todayKey)}
          </p>
          <p className="mt-0.5 text-[11.5px] leading-5 tabular-nums text-muted">
            {formatHijriDate()}
          </p>
        </div>
      </div>

      <nav aria-label="التنقل الرئيسي" className="min-h-0 flex-1 overflow-y-auto px-3 py-1">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13.5px] transition-colors duration-200 ${
                    active
                      ? "bg-accent-soft font-medium text-accent-text"
                      : "text-muted hover:bg-surface-2 hover:text-ink"
                  }`}
                >
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-2 right-0 w-[2px] rounded-full bg-accent"
                    />
                  ) : null}
                  <Icon
                    size={18}
                    strokeWidth={1.5}
                    className={active ? "text-accent-text" : "text-muted group-hover:text-ink"}
                  />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-line p-4">
        <ThemeToggle />
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 right-0 z-40 hidden w-60 border-l border-line bg-sidebar lg:block print:hidden">
      <SidebarBody />
    </aside>
  );
}
