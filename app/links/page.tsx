import type { Metadata } from "next";
import Link from "next/link";
import { getUpcomingEvents } from "@/lib/events";
import { DateBlock } from "@/components/ui/date-block";
import { SITE } from "@/lib/nav";
import { LogoMark } from "@/lib/brand-icon";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Enlaces",
  description: "WhatsApp, propiedades, galpones, tasación, eventos y sucursales de De Paola Propiedades.",
  alternates: { canonical: "/links" },
};

const wa = (text: string) => `https://wa.me/${SITE.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

const LINKS = [
  { href: "/propiedades/comprar", title: "Propiedades en venta", hint: "Casas, departamentos y PH" },
  { href: "/propiedades/alquilar", title: "Alquileres", hint: "Disponibles ahora" },
  { href: "/propiedades/galpones", title: "Galpones y depósitos", hint: "Zona industrial de Vicente López" },
  { href: "/vender/tasacion", title: "Tasá tu propiedad", hint: "Sin compromiso" },
  { href: "/emprendimientos/campus-norte", title: "Campus Norte", hint: "Emprendimiento en Villa Martelli" },
  { href: "/sucursales", title: "Sucursales", hint: "Florida y Villa Martelli" },
];

export default async function LinksPage() {
  const events = await getUpcomingEvents(2);
  const row = "flex min-h-16 items-center gap-3 rounded-card border border-white/15 bg-white/[0.07] px-4 text-white transition-colors hover:bg-white/15";

  return (
    <main className="min-h-screen bg-brand-dark px-5 py-10">
      <div className="mx-auto max-w-md">
        <header className="mb-7 flex flex-col items-center text-center">
          <LogoMark className="mb-5 h-16" colorClassName="bg-[#F5E7CB]" />
          <h1 className="text-2xl text-white">{SITE.name}</h1>
          <p className="text-sm text-white/70">Zona Norte · Tatiana De Paola</p>
        </header>

        <a href={wa("Hola, los encontré en Instagram y quería consultar.")} target="_blank" rel="noopener noreferrer" className="mb-6 flex min-h-14 items-center justify-center rounded-pill bg-whatsapp px-5 text-base font-semibold text-white">
          Escribinos por WhatsApp
        </a>

        {events.length > 0 && (
          <ul className="mb-6 grid gap-3">
            {events.map((event) => (
              <li key={event.id}>
                <Link href={`/eventos/${event.slug}`} className="flex items-center gap-3 rounded-card bg-white p-3">
                  <DateBlock date={event.startsAt} />
                  <span className="min-w-0">
                    <span className="block text-xs font-medium uppercase tracking-wider text-alert">{event.isSample ? "Ejemplo · " : ""}{event.kind === "SORTEO" ? "Sorteo" : "Próximo evento"}</span>
                    <span className="block font-medium leading-snug text-ink">{event.title}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <ul className="grid gap-3">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={row}>
                <span className="flex-1">
                  <span className="block font-display text-lg leading-tight">{link.title}</span>
                  <span className="block text-[13px] text-white/60">{link.hint}</span>
                </span>
                <span aria-hidden="true" className="text-xl text-white/50">›</span>
              </Link>
            </li>
          ))}
        </ul>

        <footer className="mt-10 text-center text-xs text-white/50">
          <p className="text-white/50">{SITE.legalId}</p>
          <p className="mt-1 text-white/50">Desarrollado por Aura Soft Solutions</p>
        </footer>
      </div>
    </main>
  );
}
