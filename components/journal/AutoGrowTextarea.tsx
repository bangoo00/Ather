"use client";

import { useEffect, useRef, type TextareaHTMLAttributes } from "react";

type AutoGrowTextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "rows"> & {
  value: string;
  minHeight?: number;
};

export function AutoGrowTextarea({
  value,
  minHeight = 52,
  className,
  ...rest
}: AutoGrowTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const element = textareaRef.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.max(minHeight, element.scrollHeight)}px`;
  }, [value, minHeight]);

  return (
    <textarea
      ref={textareaRef}
      rows={1}
      value={value}
      style={{ minHeight }}
      className={`block resize-none overflow-hidden ${className ?? ""}`}
      {...rest}
    />
  );
}
