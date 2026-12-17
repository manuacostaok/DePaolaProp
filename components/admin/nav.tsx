"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const ICONS = {
  hoy: "M3 11.5 12 4l9 7.5M5.5 10v10h13V10",
  consultas: "M4 5h16v11H9l-5 4V5Z",
  propiedades: "M4 21V5l8-2v18M12 8h8v13M2 21h20M7 8h2M7 12h2M15 12h2M15 16h2",
  eventos: "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4",
  mas: "M5 12h.01M12 12h.01M19 12h.01",
  contenido: "M5 4h14v16H5zM8 8h8M8 12h8M8 16h5",
  agentes: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c1-4 4-6 8-6s7 2 8 6",
  articulos: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7",
  suscriptores: "M3 6h18v12H3zM3 7l9 7 9-7",
  ayuda: "M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z",
} as const;

export type NavIcon = keyof typeof ICONS;
export interface AdminNavItem {
  href: string;
  label: string;
  icon: NavIcon;
  badge?: number;
}

function Icon({ name, className }: { name: NavIcon; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-[22px]", className)} fill="none" stroke="currentColor" strokeWidth={name === "mas" ? 3 : 1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

function useActive() {
  const pathname = usePathname();
  return (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
}

export function SideNav({ items }: { items: AdminNavItem[] }) {
  const isActive = useActive();
  return (
    <nav aria-label="Panel" className="flex flex-col gap-0.5">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(item.href) ? "page" : undefined}
          className={cn(
            "flex min-h-11 items-center gap-3 rounded-control px-3 text-[14.5px] transition-colors",
            isActive(item.href) ? "bg-white text-brand-dark" : "text-white/80 hover:bg-white/10 hover:text-white",
          )}
        >
          <Icon name={item.icon} />
          <span className="flex-1">{item.label}</span>
          {!!item.badge && <span className="rounded-full bg-alert px-2 text-xs font-medium text-white">{item.badge}</span>}
        </Link>
      ))}
    </nav>
  );
}

export function TabBar({ items }: { items: AdminNavItem[] }) {
  const isActive = useActive();
  return (
    <nav aria-label="Panel" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden print:hidden">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(item.href) ? "page" : undefined}
          className={cn(
            "relative flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium",
            isActive(item.href) ? "text-brand" : "text-ink-soft",
          )}
        >
          {isActive(item.href) && <span className="absolute inset-x-5 top-0 h-0.5 bg-brand" />}
          <Icon name={item.icon} />
          {item.label}
          {!!item.badge && (
            <span className="absolute right-[calc(50%-24px)] top-1.5 min-w-5 rounded-full bg-alert px-1.5 text-center text-[11px] text-white">{item.badge}</span>
          )}
        </Link>
      ))}
    </nav>
  );
}

export function MenuList({ items }: { items: AdminNavItem[] }) {
  return (
    <ul className="divide-y divide-line rounded-card border border-line bg-white">
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} className="flex min-h-14 items-center gap-3 px-4 text-[15px] text-ink">
            <Icon name={item.icon} className="text-brand" />
            <span className="flex-1">{item.label}</span>
            <span aria-hidden="true" className="text-ink-soft">›</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
