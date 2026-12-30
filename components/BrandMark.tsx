import type { ReactNode } from "react";

type BrandSize = "sm" | "md" | "lg";

const BOX_CLASSES: Record<BrandSize, string> = {
  sm: "h-8 w-8 rounded-[9px]",
  md: "h-9 w-9 rounded-[10px]",
  lg: "h-11 w-11 rounded-xl",
};

const ICON_PIXELS: Record<BrandSize, number> = {
  sm: 17,
  md: 19,
  lg: 23,
};

/** A quiet geometric monogram: a mihrab-like arch on a grounding line, with one point above. */
export function BrandMark({ size = "md" }: { size?: BrandSize }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center bg-accent-solid text-on-accent ${BOX_CLASSES[size]}`}
      aria-hidden="true"
    >
      <svg
        width={ICON_PIXELS[size]}
        height={ICON_PIXELS[size]}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6.5 18V11.2a5.5 5.5 0 0 1 11 0V18" />
        <path d="M4 18h16" />
        <path d="M12 4.1v1.5" />
      </svg>
    </span>
  );
}

export function BrandLockup({
  size = "md",
  subtitle = "دفتر يوميّ هادئ",
  children,
}: {
  size?: BrandSize;
  subtitle?: string | null;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <BrandMark size={size} />
      <div className="min-w-0">
        <p className="text-[18px] font-semibold leading-none text-ink">أثر</p>
        {subtitle ? (
          <p className="mt-1.5 text-[10.5px] leading-none text-muted">{subtitle}</p>
        ) : null}
      </div>
      {children}
    </div>
  );
}
