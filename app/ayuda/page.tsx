import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/nav";

export const metadata: Metadata = {
  title: "Guía del panel",
  description: "Cómo usar el panel de gestión de De Paola Propiedades.",
  robots: { index: false, follow: false },
};

const SECTIONS: { id: string; title: string; steps: string[] }[] = [
  {
    id: "entrar",
    title: "Entrar",
    steps: [
      "Entrá a /admin desde el celular o la compu con tu email y contraseña.",
      "En el celular podés agregarlo a la pantalla de inicio desde el menú del navegador («Agregar a inicio») y queda como una app.",
      "Con 5 intentos fallidos la cuenta se bloquea 15 minutos.",
      "Si te olvidaste la contraseña, un administrador te pone una nueva desde Equipo y accesos.",
    ],
  },
  {
    id: "hoy",
    title: "Hoy",
    steps: [
      "Es lo primero que se ve: cuántas consultas faltan contestar, las próximas visitas y los eventos.",
      "En cada consulta, el botón verde abre WhatsApp con el saludo ya escrito. Después tocá «Ya lo contacté».",
    ],
  },
  {
    id: "consultas",
    title: "Consultas",
    steps: [
      "Llegan solas desde los formularios de la web. Las que entran por teléfono, Instagram o en la oficina se cargan con «+ Consulta».",
      "Adentro de cada una: cambiar el estado, agendar una visita, dejar notas y (administradores) pasarla a otro agente.",
      "Hoy no llega ningún aviso al celular cuando entra una consulta: conviene mirar el panel a la mañana y a la tarde.",
    ],
  },
  {
    id: "cruce",
    title: "Quién busca algo así",
    steps: [
      "Al abrir una propiedad activa, arriba aparece quién está buscando algo parecido, según zona, tipo, ambientes y presupuesto.",
      "«Avisar por WhatsApp» abre el mensaje armado con el enlace. No se manda solo: lo revisás y lo enviás.",
      "Las consultas cerradas no aparecen. En las que cargás a mano, completá «Qué busca» para que entren en el cruce.",
      "El presupuesto se compara solo con precios en dólares.",
    ],
  },
  {
    id: "propiedades",
    title: "Propiedades",
    steps: [
      "«+ Nueva»: primero las fotos (cámara o galería), después título, precio, zona y datos. La primera foto es la portada.",
      "Desde la lista, en un toque: cambiar el estado (activa, reservada, vendida…), destacarla o compartirla.",
      "«Compartir» arma el texto para Instagram, el mensaje de WhatsApp y un cartel con código QR para imprimir.",
    ],
  },
  {
    id: "eventos",
    title: "Eventos y sorteos",
    steps: [
      "«+ Nuevo»: título, tipo, día y hora, lugar y flyer. Encendé «Publicado» cuando quieras que se vea.",
      "Si la gente se anota en la web, compartí el enlace o el código QR en historias o en la puerta.",
      "El día del evento, tocá el círculo al lado de cada nombre para marcar que llegó.",
      "En los sorteos, «Sortear ganador» elige uno al azar. «Descargar Excel» baja la lista completa.",
    ],
  },
  {
    id: "contenido",
    title: "Zonas, Campus Norte y sucursales",
    steps: [
      "Solo administradores. Cambiás textos, fotos, financiación, horarios y teléfonos. Al guardar ya se ve en la web.",
      "Las zonas marcadas «A revisar» tienen un texto inicial: leelo, corregilo y marcá «Texto revisado».",
    ],
  },
  {
    id: "novedades",
    title: "Novedades y suscriptores",
    steps: [
      "En Novedades se escriben las notas de la web. Un agente guarda el borrador y un administrador publica.",
      "En Suscriptores (solo administradores) está la lista de emails para descargar.",
    ],
  },
  {
    id: "equipo",
    title: "Equipo y accesos",
    steps: [
      "Solo administradores: foto, datos y zonas de cada persona, y quién puede entrar.",
      "Si alguien deja el equipo, apagá «Activo»: pierde el acceso en el momento.",
    ],
  },
  {
    id: "publicaciones",
    title: "Instagram en la web",
    steps: [
      "Solo administradores: «Más» → «Instagram en la web».",
      "Pegá el enlace del reel o posteo, subí una captura como portada y tocá «Mostrar en la web».",
      "Aparecen las 6 últimas. No se actualizan solas: hay que cargarlas.",
    ],
  },
  {
    id: "instagram",
    title: "Enlace para la bio de Instagram",
    steps: [
      "La página /links junta WhatsApp, propiedades, tasación, sucursales y el próximo evento. Poné ese enlace en la bio.",
    ],
  },
];

export default function HelpPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-8 sm:py-12">
      <Link href="/admin" className="mb-4 inline-flex min-h-10 items-center text-sm text-ink-soft">← Volver al panel</Link>
      <h1 className="mb-2 text-[clamp(2rem,7vw,3rem)] leading-tight text-brand-dark">Guía del panel</h1>
      <p className="mb-6">Todo lo que se puede hacer, en pasos cortos.</p>

      <nav aria-label="Secciones" className="mb-8 flex flex-wrap gap-2">
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="inline-flex min-h-10 items-center rounded-pill border border-line bg-white px-3.5 text-sm text-ink">
            {s.title}
          </a>
        ))}
      </nav>

      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id} className="scroll-mt-6 border-t border-line py-6">
          <h2 className="mb-3 text-2xl text-ink">{s.title}</h2>
          <ul className="grid gap-2.5 text-[15px] leading-relaxed text-ink">
            {s.steps.map((step) => (
              <li key={step} className="flex gap-2.5">
                <span aria-hidden="true" className="text-brand">•</span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <footer className="border-t border-line pt-6 text-xs text-ink-soft">
        <p>{SITE.name}</p>
        <p className="mt-1">
          Desarrollado por{" "}
          <a href="https://aurasoftsolutions.com.ar" target="_blank" rel="noopener noreferrer" className="underline">Aura Soft Solutions</a>
        </p>
      </footer>
    </main>
  );
}
