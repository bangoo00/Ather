"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  BedDouble,
  ChevronDown,
  Layers,
  ListChecks,
  Minus,
  Moon,
  MoonStar,
  Printer,
  Star,
  type LucideIcon,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useApp } from "@/components/AppProvider";
import { PageHeader } from "@/components/PageHeader";
import {
  formatMonthLabel,
  getTodayKey,
  shiftMonth,
} from "@/lib/dates";
import { formatDecimal, formatPercent } from "@/lib/format";
import {
  getMonthMetrics,
  relativeDelta,
  type FajrSleepCorrelation,
  type MonthMetrics,
} from "@/lib/metrics";

interface MetricItem {
  key: string;
  label: string;
  icon: LucideIcon;
  value: string;
  unit?: string;
  hint: string;
  previousDisplay: string;
  delta: number | null;
}

function deltaDisplay(delta: number | null): {
  text: string;
  tone: "good" | "bad" | "neutral";
  icon: LucideIcon;
} {
  if (delta === null) return { text: "لا مقارنة", tone: "neutral", icon: Minus };
  const rounded = Math.round(delta);
  if (rounded === 0) return { text: "0%", tone: "neutral", icon: Minus };
  if (rounded > 0) {
    return { text: `+${rounded}%`, tone: "good", icon: ArrowUpRight };
  }
  return { text: `−${Math.abs(rounded)}%`, tone: "bad", icon: ArrowDownRight };
}

function DeltaChip({ delta }: { delta: number | null }) {
  const meta = deltaDisplay(delta);
  const Icon = meta.icon;
  const toneClass =
    meta.tone === "good"
      ? "bg-good-soft text-good"
      : meta.tone === "bad"
        ? "bg-bad-soft text-bad"
        : "bg-empty text-muted";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10.5px] font-medium leading-none tabular-nums ${toneClass}`}
    >
      <Icon size={12} strokeWidth={1.5} />
      <span dir="ltr" className="tabular-nums">
        {meta.text}
      </span>
    </span>
  );
}

function MetricCard({ metric }: { metric: MetricItem }) {
  const Icon = metric.icon;
  return (
    <article className="report-card flex flex-col rounded-xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11.5px] leading-5 text-muted">{metric.label}</p>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-paper text-muted">
          <Icon size={16} strokeWidth={1.5} />
        </span>
      </div>

      <p className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span dir="ltr" className="text-[28px] font-semibold leading-none tabular-nums text-ink">
          {metric.value}
        </span>
        {metric.unit ? (
          <span className="text-[11.5px] text-muted">{metric.unit}</span>
        ) : null}
      </p>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <DeltaChip delta={metric.delta} />
        <span className="text-[10.5px] text-muted">
          السابق: <span className="tabular-nums">{metric.previousDisplay}</span>
        </span>
      </div>

      <p className="mt-2.5 text-[11px] leading-5 tabular-nums text-muted">{metric.hint}</p>
    </article>
  );
}

function nightsLabel(count: number): string {
  if (count === 0) return "لا ليالٍ";
  if (count === 1) return "ليلة واحدة";
  if (count === 2) return "ليلتان";
  if (count <= 10) return `${count} ليالٍ`;
  return `${count} ليلة`;
}

function buildInsightSentence(correlation: FajrSleepCorrelation): string {
  const { onTimeAvg, otherAvg, onTimeNights, otherNights, difference } = correlation;

  if (onTimeAvg !== null && otherAvg !== null && difference !== null) {
    const gap = Math.abs(difference).toFixed(1);
    if (Math.abs(difference) < 0.05) {
      return "لم يختلف متوسط نومك كثيرًا بين الأيام التي صلّيت فيها الفجر في وقته والأيام الأخرى.";
    }
    if (difference > 0) {
      return `في الأيام التي صلّيت فيها الفجر في وقته، نمت في المتوسط ${gap} ساعة أكثر من الأيام التي تأخرت فيها أو قضيت.`;
    }
    return `في الأيام التي صلّيت فيها الفجر في وقته، كان نومك أقصر بمقدار ${gap} ساعة في المتوسط.`;
  }

  if (onTimeAvg !== null) {
    return `لدينا ${nightsLabel(onTimeNights)} مع فجر في وقته، لكن لا توجد بعد ليالٍ كافية للمقارنة مع أيام التأخر أو القضاء.`;
  }
  if (otherAvg !== null) {
    return `لدينا ${nightsLabel(otherNights)} مع فجر متأخر أو مقضيّ، لكن لا توجد بعد ليالٍ كافية للمقارنة مع أيام الفجر في وقته.`;
  }
  return "سجّل نومك وحالة صلاة الفجر في الأيام القادمة، ثم عُد إلى هنا لتظهر لك المقارنة.";
}

function CorrelationColumn({
  label,
  nights,
  avg,
  tone,
}: {
  label: string;
  nights: number;
  avg: number | null;
  tone: "good" | "warn";
}) {
  const width =
    avg !== null ? `${Math.max(4, Math.min(100, (avg / 10) * 100))}%` : "0%";
  return (
    <div className="rounded-lg border border-line bg-paper p-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[12px] text-muted">{label}</p>
        <span className="shrink-0 text-[10.5px] tabular-nums text-faint">
          {nightsLabel(nights)}
        </span>
      </div>
      <p className="mt-2.5 flex items-baseline gap-1.5 text-[24px] font-semibold leading-none tabular-nums text-ink">
        {avg !== null ? avg.toFixed(1) : "—"}
        <span className="text-[11.5px] font-normal text-muted">ساعة في المتوسط</span>
      </p>
      <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-empty">
        <div
          className={`h-full rounded-full ${tone === "good" ? "bg-accent" : "bg-warn"}`}
          style={{ width }}
        />
      </div>
    </div>
  );
}

export default function ReviewPage() {
  const { data, activeMonth, availableMonths, setActiveMonth } = useApp();
  const todayKey = getTodayKey();
  const monthLabel = formatMonthLabel(activeMonth);

  const current: MonthMetrics = getMonthMetrics(data, activeMonth, todayKey);
  const previousMonthKey = shiftMonth(activeMonth, -1);
  const previous: MonthMetrics = getMonthMetrics(data, previousMonthKey, todayKey);
  const previousLabel = formatMonthLabel(previousMonthKey);

  const hasPreviousData =
    previous.prayers.logged > 0 ||
    previous.sunnahTotal > 0 ||
    previous.habits.scheduled > 0 ||
    previous.sleep.entries > 0 ||
    previous.journalEntries > 0;
  const hasCurrentData =
    current.prayers.logged > 0 ||
    current.sunnahTotal > 0 ||
    current.habits.scheduled > 0 ||
    current.sleep.entries > 0 ||
    current.journalEntries > 0;

  const metrics: MetricItem[] = [
    {
      key: "prayers",
      label: "الصلوات في وقتها",
      icon: MoonStar,
      value: formatPercent(current.prayers.rate),
      hint:
        current.prayers.logged > 0
          ? `${current.prayers.onTime} من ${current.prayers.logged} صلاة في وقتها`
          : "لا توجد صلوات مسجّلة",
      previousDisplay: formatPercent(previous.prayers.rate),
      delta: relativeDelta(current.prayers.rate, previous.prayers.rate),
    },
    {
      key: "sunnah",
      label: "متوسط السنن اليومية",
      icon: Layers,
      value: formatDecimal(current.sunnahDailyAvg, 1),
      unit: "ركعة يوميًا",
      hint:
        current.elapsedDays > 0
          ? `المجموع ${current.sunnahTotal} ركعة خلال ${current.elapsedDays} يومًا`
          : "لا توجد أيام محتسبة",
      previousDisplay:
        previous.sunnahTotal > 0 && previous.sunnahDailyAvg !== null
          ? `${formatDecimal(previous.sunnahDailyAvg, 1)} ركعة`
          : "—",
      delta: relativeDelta(current.sunnahDailyAvg, previous.sunnahDailyAvg),
    },
    {
      key: "habits",
      label: "انتظام العادات",
      icon: ListChecks,
      value: formatPercent(current.habits.rate),
      hint:
        current.habits.scheduled > 0
          ? `${current.habits.completed} من ${current.habits.scheduled} فرصة مجدولة`
          : "لا توجد عادات مجدولة",
      previousDisplay: formatPercent(previous.habits.rate),
      delta: relativeDelta(current.habits.rate, previous.habits.rate),
    },
    {
      key: "sleep",
      label: "متوسط ساعات النوم",
      icon: Moon,
      value: formatDecimal(current.sleep.avgHours, 1),
      unit: "ساعة",
      hint:
        current.sleep.entries > 0
          ? `ليالٍ كافية: ${current.sleep.enoughNights} من ${current.sleep.entries}`
          : "لا توجد ليالٍ مسجّلة",
      previousDisplay:
        previous.sleep.avgHours !== null
          ? `${formatDecimal(previous.sleep.avgHours, 1)} ساعة`
          : "—",
      delta: relativeDelta(current.sleep.avgHours, previous.sleep.avgHours),
    },
  ];

  const validDeltas = metrics
    .map((metric) => metric.delta)
    .filter((delta): delta is number => delta !== null);
  const averageDelta =
    validDeltas.length > 0
      ? validDeltas.reduce((sum, delta) => sum + delta, 0) / validDeltas.length
      : null;

  let headline = "شهر نقرأه على مهل";
  if (!hasCurrentData) {
    headline = "شهر هادئ بلا أرقام بعد";
  } else if (averageDelta !== null) {
    if (averageDelta > 1.5) headline = "شهر من التقدّم الهادئ";
    else if (averageDelta < -1.5) headline = "شهر يستحق نظرة ألطف";
    else headline = "شهر ثابت الخطى";
  }

  const summaryPieces: string[] = [];
  if (current.prayers.rate !== null) {
    summaryPieces.push(
      `التزمت بصلواتك في وقتها بنسبة ${formatPercent(current.prayers.rate)}`,
    );
  }
  if (current.sunnahDailyAvg !== null) {
    summaryPieces.push(
      `وبمعدل ${formatDecimal(current.sunnahDailyAvg, 1)} ركعة سنن في اليوم`,
    );
  }
  if (current.habits.rate !== null) {
    summaryPieces.push(`وبلغ انتظام عاداتك ${formatPercent(current.habits.rate)}`);
  }
  if (current.sleep.avgHours !== null) {
    summaryPieces.push(
      `ونمت في المتوسط ${current.sleep.avgHours.toFixed(1)} ساعة في الليلة`,
    );
  }
  const summarySentence =
    summaryPieces.length > 0
      ? `${summaryPieces.join("، ")}.`
      : "لم تُسجّل أرقامًا في هذا الشهر بعد.";

  const journalSentence =
    current.journalEntries > 0
      ? `دوّنت ${current.journalEntries} لحظة، وميّزت ${current.starredDays} منها ضمن أبرز أحداث الشهر.`
      : "لم تكتب ملاحظات في اليوميات هذا الشهر.";

  const correlation = current.fajrSleep;
  const insightSentence = buildInsightSentence(correlation);
  const showCorrelation =
    correlation.onTimeAvg !== null || correlation.otherAvg !== null;
  const best = current.prayers.best;

  return (
    <div>
      <div className="print:hidden">
        <PageHeader
          kicker="وقفة هادئة"
          title="المراجعة الشهرية"
          description="نظرة أوسع على شهرك: ماذا تحسّن، وماذا يحتاج إلى لطف أكبر؟ ثم اطبعه أو احفظه PDF."
          actions={
            <>
              <div className="relative">
                <label htmlFor="review-month" className="sr-only">
                  اختر الشهر
                </label>
                <select
                  id="review-month"
                  value={activeMonth}
                  onChange={(event) => setActiveMonth(event.target.value)}
                  className="h-10 w-full appearance-none rounded-lg border border-line bg-surface ps-3.5 pe-9 text-[12.5px] font-medium tabular-nums text-ink transition-colors duration-200 hover:bg-surface-2 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                >
                  {availableMonths.map((monthKey) => (
                    <option key={monthKey} value={monthKey}>
                      {formatMonthLabel(monthKey)}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                />
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                title="اطبع الملخص أو احفظه PDF من نافذة الطباعة"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-accent-solid px-4 text-[12.5px] font-medium text-on-accent transition-colors duration-200 hover:bg-accent-solid-hover"
              >
                <Printer size={15} strokeWidth={1.5} />
                طباعة / تصدير الملخص
              </button>
            </>
          }
        />
        <p className="-mt-3 mb-5 text-[11.5px] leading-5 text-muted sm:-mt-4">
          اختر الشهر من القائمة، ثم اطبع الملخص أو احفظه PDF من نافذة الطباعة. نسبة
          التغيّر تُقارن بالشهر السابق.
        </p>
      </div>

      <article className="print-report">
        {/* Appears only in print, replacing the on-screen page header. */}
        <div className="mb-5 hidden border-b border-line pb-4 print:flex print:items-center print:justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark size="sm" />
            <div>
              <p className="text-[16px] font-semibold leading-none text-ink">أثر</p>
              <p className="mt-1.5 text-[10px] leading-none text-muted">دفتر يوميّ هادئ</p>
            </div>
          </div>
          <div className="text-left">
            <p className="text-[12px] font-medium text-ink">المراجعة الشهرية</p>
            <p className="mt-1.5 text-[11px] tabular-nums text-muted">{monthLabel}</p>
          </div>
        </div>

        <section
          aria-labelledby="review-headline"
          className="report-block rounded-xl border border-line bg-surface p-5 sm:p-6"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11px] font-medium text-accent-text">
                تقرير شهري · {monthLabel}
              </p>
              <h2
                id="review-headline"
                className="mt-2 text-[22px] font-semibold leading-[1.45] text-ink sm:text-[26px]"
              >
                {headline}
              </h2>
              <p className="mt-2.5 text-[13px] leading-7 text-muted">{summarySentence}</p>
              <p className="mt-1.5 text-[13px] leading-7 text-muted">{journalSentence}</p>
            </div>
            <div className="shrink-0 rounded-lg border border-line bg-paper px-4 py-3">
              <p className="text-[10.5px] text-muted">أنجزت حتى الآن</p>
              <p className="mt-1.5 text-[20px] font-semibold leading-none tabular-nums text-ink">
                {current.elapsedDays}{" "}
                <span className="text-[12px] font-normal text-muted">
                  من {current.totalDays} يومًا
                </span>
              </p>
            </div>
          </div>
        </section>

        <div className="mt-6 mb-3">
          <h2 className="text-[15px] font-semibold text-ink">أبرز الأرقام</h2>
          <p className="mt-1 text-[11.5px] leading-5 text-muted">
            {hasPreviousData
              ? `مقارنة مع ${previousLabel} · نسبة التغيّر من الشهر السابق.`
              : `لا توجد بيانات لشهر ${previousLabel}، لذلك لا تظهر مقارنة بعد.`}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric) => (
            <MetricCard key={metric.key} metric={metric} />
          ))}
        </div>

        <section
          aria-labelledby="correlation-title"
          className="report-block report-card mt-5 rounded-xl border border-line border-s-[3px] border-s-accent-solid bg-surface p-5 sm:p-6"
        >
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-text">
              <MoonStar size={19} strokeWidth={1.5} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium text-accent-text">قراءة في العلاقة</p>
              <h2
                id="correlation-title"
                className="mt-1.5 text-[17px] font-semibold leading-7 text-ink"
              >
                نومك وصلاة الفجر
              </h2>
              <p className="mt-2 text-[12.5px] leading-7 text-muted">{insightSentence}</p>

              {showCorrelation ? (
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <CorrelationColumn
                    label="أيام الفجر في وقته"
                    nights={correlation.onTimeNights}
                    avg={correlation.onTimeAvg}
                    tone="good"
                  />
                  <CorrelationColumn
                    label="أيام التأخر أو القضاء"
                    nights={correlation.otherNights}
                    avg={correlation.otherAvg}
                    tone="warn"
                  />
                </div>
              ) : null}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="glance-title"
          className="report-block mt-5 overflow-hidden rounded-xl border border-line bg-surface"
        >
          <div className="border-b border-line px-4 py-4 sm:px-5">
            <h2 id="glance-title" className="text-[15px] font-semibold text-ink">
              لمحات من الشهر
            </h2>
          </div>
          <dl className="grid grid-cols-1 gap-px bg-line sm:grid-cols-3">
            <div className="bg-surface px-4 py-4 sm:px-5">
              <dt className="flex items-center gap-2 text-[11.5px] text-muted">
                <Award size={15} strokeWidth={1.5} className="text-muted" />
                أكثر صلاة انضباطًا
              </dt>
              <dd className="mt-2 text-[18px] font-semibold leading-7 text-ink">
                {best ? best.label : "—"}
              </dd>
              <p className="mt-1 text-[11px] leading-5 tabular-nums text-muted">
                {best
                  ? `${formatPercent(best.rate)} في وقتها · ${best.onTime} من ${best.logged}`
                  : "تظهر النتيجة بعد تسجيل الصلوات"}
              </p>
            </div>

            <div className="bg-surface px-4 py-4 sm:px-5">
              <dt className="flex items-center gap-2 text-[11.5px] text-muted">
                <BedDouble size={15} strokeWidth={1.5} className="text-muted" />
                ليالٍ كافية
              </dt>
              <dd className="mt-2 text-[18px] font-semibold leading-7 tabular-nums text-ink">
                {current.sleep.entries > 0
                  ? `${current.sleep.enoughNights} من ${current.sleep.entries}`
                  : "—"}
              </dd>
              <p className="mt-1 text-[11px] leading-5 tabular-nums text-muted">
                {current.sleep.entries > 0
                  ? `متوسط النوم ${formatDecimal(current.sleep.avgHours, 1)} ساعة`
                  : "لا توجد ليالٍ مسجّلة"}
              </p>
            </div>

            <div className="bg-surface px-4 py-4 sm:px-5">
              <dt className="flex items-center gap-2 text-[11.5px] text-muted">
                <Star size={15} strokeWidth={1.5} className="text-warn" />
                أيام مميزة
              </dt>
              <dd className="mt-2 text-[18px] font-semibold leading-7 tabular-nums text-ink">
                {current.starredDays}
              </dd>
              <p className="mt-1 text-[11px] leading-5 tabular-nums text-muted">
                من {current.journalEntries} ملاحظة مدوّنة
              </p>
            </div>
          </dl>
        </section>
      </article>
    </div>
  );
}
