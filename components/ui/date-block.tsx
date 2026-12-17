import { cn } from "@/lib/cn";
import { dayNumber, monthShort } from "@/lib/dates";

export function DateBlock({ date, className }: { date: Date; className?: string }) {
  return (
    <span className={cn("flex size-12 shrink-0 flex-col items-center justify-center rounded-control bg-brand-tint text-brand-dark", className)}>
      <span className="font-display text-xl leading-none">{dayNumber(date)}</span>
      <span className="text-[11px] uppercase tracking-wider">{monthShort(date)}</span>
    </span>
  );
}
