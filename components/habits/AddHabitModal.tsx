"use client";

import { Check, ChevronDown, Hash, Plus, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  FREQUENCY_HINTS,
  FREQUENCY_LABELS,
  TRACKING_LABELS,
} from "@/lib/constants";
import type { HabitFrequency, HabitInput, HabitTrackingType } from "@/lib/types";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const FREQUENCY_OPTIONS: HabitFrequency[] = ["daily", "weekdays", "weekends"];

export function AddHabitModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (input: HabitInput) => void;
}) {
  const [name, setName] = useState("");
  const [type, setType] = useState<HabitTrackingType>("boolean");
  const [targetText, setTargetText] = useState("1");
  const [frequency, setFrequency] = useState<HabitFrequency>("daily");
  const [error, setError] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const targetInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frame = window.requestAnimationFrame(() => nameInputRef.current?.focus());

    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [onClose]);

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
    if (!nodes || nodes.length === 0) return;
    const focusable = Array.from(nodes);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey) {
      if (active === first || !dialogRef.current?.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const chooseType = (nextType: HabitTrackingType) => {
    setType(nextType);
    setError(null);
    if (nextType === "numeric" && (targetText.trim() === "" || targetText.trim() === "1")) {
      setTargetText("10");
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError("اكتب اسمًا للعادة أولًا.");
      nameInputRef.current?.focus();
      return;
    }

    let target = 1;
    if (type === "numeric") {
      const parsed = Number(targetText);
      if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed < 1 || parsed > 999) {
        setError("أدخل قيمة مستهدفة صحيحة بين 1 و999.");
        targetInputRef.current?.focus();
        return;
      }
      target = parsed;
    }

    onSubmit({ name: cleanName, type, target, frequency });
  };

  const fieldClass =
    "h-11 w-full rounded-lg border border-line bg-paper px-3.5 text-[13px] text-ink transition-colors placeholder:text-faint focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 disabled:cursor-not-allowed disabled:opacity-55";

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6">
      <div
        aria-hidden="true"
        className="animate-fade absolute inset-0 bg-[var(--overlay)]"
        onClick={onClose}
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-habit-title"
        aria-describedby="add-habit-description"
        onKeyDown={handleDialogKeyDown}
        className="animate-dialog relative max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto rounded-xl border border-line bg-surface shadow-[0_24px_60px_rgba(20,20,19,0.18)]"
      >
        <div className="flex items-start justify-between gap-4 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
          <div>
            <p className="text-[11px] font-medium text-accent-text">عادة جديدة</p>
            <h2
              id="add-habit-title"
              className="mt-1.5 text-[19px] font-semibold leading-7 text-ink"
            >
              أضف عادة إلى دفترك
            </h2>
            <p id="add-habit-description" className="mt-1 text-[12px] leading-5 text-muted">
              اجعلها صغيرة وواضحة، تسهل المحافظة عليها كل يوم.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <X size={17} strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-5 pb-5 sm:px-6 sm:pb-6">
          <div>
            <label
              htmlFor="habit-name"
              className="mb-1.5 block text-[12px] font-medium text-ink"
            >
              اسم العادة
            </label>
            <input
              ref={nameInputRef}
              id="habit-name"
              name="habit-name"
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (error) setError(null);
              }}
              maxLength={60}
              autoComplete="off"
              placeholder="مثال: المشي 20 دقيقة"
              aria-invalid={Boolean(error && !name.trim())}
              className={fieldClass}
            />
          </div>

          <fieldset>
            <legend className="mb-1.5 block text-[12px] font-medium text-ink">
              نوع التتبع
            </legend>
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-paper p-1">
              {(["boolean", "numeric"] as const).map((option) => {
                const active = type === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => chooseType(option)}
                    className={`inline-flex items-center justify-center gap-2 rounded-md border px-3 py-2 text-[12.5px] transition-colors duration-200 ${
                      active
                        ? "border-line bg-surface font-medium text-ink"
                        : "border-transparent text-muted hover:text-ink"
                    }`}
                  >
                    {option === "boolean" ? (
                      <Check size={15} strokeWidth={1.5} />
                    ) : (
                      <Hash size={15} strokeWidth={1.5} />
                    )}
                    {TRACKING_LABELS[option]}
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] leading-5 text-muted">
              {type === "boolean"
                ? "تكفي الإشارة إلى أنها أُنجزت اليوم."
                : "سجّل القيمة اليومية، ويعتبر الهدف مكتملًا عند بلوغه."}
            </p>
          </fieldset>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="habit-target"
                className="mb-1.5 block text-[12px] font-medium text-ink"
              >
                القيمة المستهدفة
              </label>
              <input
                ref={targetInputRef}
                id="habit-target"
                name="habit-target"
                type="number"
                inputMode="numeric"
                min={1}
                max={999}
                step={1}
                disabled={type === "boolean"}
                value={type === "boolean" ? "1" : targetText}
                onChange={(event) => {
                  setTargetText(event.target.value);
                  if (error) setError(null);
                }}
                aria-describedby="habit-target-hint"
                className={`${fieldClass} tabular-nums`}
              />
              <p id="habit-target-hint" className="mt-1.5 text-[11px] leading-5 text-muted">
                {type === "boolean" ? "يكفي إنجاز واحد يوميًا." : "عدد الوحدات المطلوب كل يوم."}
              </p>
            </div>

            <div>
              <label
                htmlFor="habit-frequency"
                className="mb-1.5 block text-[12px] font-medium text-ink"
              >
                التكرار
              </label>
              <div className="relative">
                <select
                  id="habit-frequency"
                  name="habit-frequency"
                  value={frequency}
                  onChange={(event) => setFrequency(event.target.value as HabitFrequency)}
                  aria-describedby="habit-frequency-hint"
                  className={`${fieldClass} appearance-none pe-9`}
                >
                  {FREQUENCY_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {FREQUENCY_LABELS[option]}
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
              <p id="habit-frequency-hint" className="mt-1.5 text-[11px] leading-5 text-muted">
                {FREQUENCY_HINTS[frequency]}
              </p>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-bad/25 bg-bad-soft px-3.5 py-2.5 text-[12px] leading-5 text-bad"
            >
              {error}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-lg border border-line bg-surface px-4 py-2.5 text-[12.5px] font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent-solid px-4 py-2.5 text-[12.5px] font-medium text-on-accent transition-colors hover:bg-accent-solid-hover"
            >
              <Plus size={15} strokeWidth={1.5} />
              إضافة العادة
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
