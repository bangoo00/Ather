import { Circle, CircleCheck, Clock, RotateCcw } from "lucide-react";
import type { PrayerStatus } from "@/lib/types";

export function PrayerStatusIcon({
  status,
  size = 15,
  className,
}: {
  status: PrayerStatus | null;
  size?: number;
  className?: string;
}) {
  if (status === "ontime") {
    return <CircleCheck size={size} strokeWidth={1.5} className={className} />;
  }
  if (status === "late") {
    return <Clock size={size} strokeWidth={1.5} className={className} />;
  }
  if (status === "qada") {
    return <RotateCcw size={size} strokeWidth={1.5} className={className} />;
  }
  return <Circle size={size} strokeWidth={1.5} className={`opacity-45 ${className ?? ""}`} />;
}
