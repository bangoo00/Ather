"use client";

import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { BrandMark } from "./BrandMark";
import { Sidebar, SidebarBody } from "./Sidebar";
import { ThemeToggle } from "./ThemeToggle";
import { formatDayMonth, getTodayKey } from "@/lib/dates";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const todayKey = getTodayKey();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  // The landing page owns its own layout (no sidebar, no mobile header).
  if (pathname === "/") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-paper">
      <Sidebar />

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-paper px-4 py-3 lg:hidden print:hidden">
        <div className="flex items-center gap-2.5">
          <BrandMark size="sm" />
          <div>
            <p className="text-[15px] font-semibold leading-none text-ink">أثر</p>
            <p className="mt-1.5 text-[10.5px] leading-none tabular-nums text-muted">
              {formatDayMonth(todayKey)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="فتح القائمة"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink"
          >
            <Menu size={18} strokeWidth={1.5} />
          </button>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden print:hidden">
          <button
            type="button"
            aria-label="إغلاق القائمة"
            onClick={() => setOpen(false)}
            className="animate-fade absolute inset-0 h-full w-full cursor-default bg-[var(--overlay)]"
          />
          <aside
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="قائمة التنقل"
            className="animate-drawer absolute inset-y-0 right-0 flex w-[282px] max-w-[86vw] flex-col border-l border-line bg-sidebar"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="إغلاق القائمة"
              className="absolute left-4 top-6 z-10 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <X size={17} strokeWidth={1.5} />
            </button>
            <SidebarBody onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="lg:pr-60 print:pr-0">
        <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-6 print:max-w-none print:p-0">
          <div key={pathname} className="page-enter">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
