import {
  CalendarRange,
  ListChecks,
  Moon,
  MoonStar,
  NotebookPen,
  Sun,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "اليوم", icon: Sun },
  { href: "/prayers", label: "الصلوات والسنن", icon: MoonStar },
  { href: "/habits", label: "العادات", icon: ListChecks },
  { href: "/sleep", label: "النوم", icon: Moon },
  { href: "/journal", label: "اليوميات", icon: NotebookPen },
  { href: "/review", label: "المراجعة الشهرية", icon: CalendarRange },
];
