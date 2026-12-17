import Link from "next/link";
import type { LeadStatus } from "@prisma/client";
import { cn } from "@/lib/cn";
import { LEAD_STATUS_LABELS } from "@/lib/labels";

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[28px] leading-tight text-brand-dark sm:text-[32px]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-card border border-line bg-white", className)}>
      {title && (
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h2 className="text-lg text-ink">{title}</h2>
          {action}
        </header>
      )}
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-line bg-white/60 px-5 py-10 text-center">
      <p className="mb-1 font-medium text-ink">{title}</p>
      {children && <div className="text-sm text-ink-soft">{children}</div>}
    </div>
  );
}

const STATUS_STYLES: Record<LeadStatus, string> = {
  NUEVO: "bg-alert/15 text-[#7a5418]",
  CONTACTADO: "bg-brand-tint text-brand-dark",
  EN_PROCESO: "bg-success/15 text-[#2c5a43]",
  CERRADO: "bg-bg-alt text-ink-soft",
};

export function StatusPill({ status }: { status: LeadStatus }) {
  return (
    <span className={cn("inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium", STATUS_STYLES[status])}>
      {LEAD_STATUS_LABELS[status]}
    </span>
  );
}

/** Filtro tipo pastilla: un link, así funciona con el botón "atrás". */
export function FilterChip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={cn(
        "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm transition-colors",
        active ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand",
      )}
    >
      {children}
    </Link>
  );
}
