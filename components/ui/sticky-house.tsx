"use client";

import { useEffect, useRef, useState } from "react";
import { clamp01, onScrollFrame } from "@/lib/scroll-frame";
import { cn } from "@/lib/cn";

// Momento firma de Home: la pantalla queda anclada mientras el scroll cuenta
// "un solo agente, del primer contacto al cierre". La casa se dibuja al entrar
// y cada etapa le suma algo propio: la visita trae a las personas, la
// tasación las medidas, la negociación el cartel «Reservada» y la escritura
// prende las ventanas, pone «Vendida» y entrega la llave.
//
// Importante: el <section> que contiene esto NO puede tener overflow-hidden
// (rompe el sticky) — usar overflow-clip.

const STAGES = [
  { label: "Primera visita", sign: "SE VENDE", text: "Quien te recibe conoce la propiedad, el barrio y a vos. No es un formulario: es una persona." },
  { label: "Tasación", sign: "SE VENDE", text: "Un valor real para el mercado de hoy, en 24 a 48 horas — no un número armado para conseguir la publicación." },
  { label: "Negociación", sign: "RESERVADA", text: "La misma persona acompaña cada oferta y cada contraoferta. Nadie te pasa de mano." },
  { label: "Escritura", sign: "VENDIDA", text: "Y sigue ahí hasta que se firma. El proceso completo, con un solo interlocutor." },
];

// Cada trazo se dibuja entre [desde, hasta] del avance del dibujo (0–1).
const HOUSE: { d: string; from: number; to: number }[] = [
  { d: "M20 262 H380", from: 0, to: 0.2 },
  { d: "M96 262 V138 H296 V262", from: 0.08, to: 0.45 },
  { d: "M76 146 L196 64 L316 146", from: 0.3, to: 0.6 },
  { d: "M262 109 V72 H284 V124", from: 0.55, to: 0.68 },
  { d: "M178 262 V200 H218 V262", from: 0.55, to: 0.75 },
  { d: "M114 164 h44 v44 h-44 Z M136 164 v44 M114 186 h44", from: 0.62, to: 0.85 },
  { d: "M236 164 h44 v44 h-44 Z M258 164 v44 M236 186 h44", from: 0.68, to: 0.9 },
  { d: "M352 262 V226 M352 226 a28 28 0 1 1 0.1 0", from: 0.7, to: 0.95 },
  { d: "M50 262 V198", from: 0.75, to: 0.9 },
];

const CREAM = "#F5E7CB";
const line = { fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/** Grupo que aparece solo en ciertas etapas. */
function Scene({ show, children }: { show: boolean; children: React.ReactNode }) {
  return (
    <g className={cn("transition-[opacity,transform] duration-500 ease-brand motion-reduce:transition-none", show ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0")}>
      {children}
    </g>
  );
}

function Person({ x }: { x: number }) {
  return (
    <g {...line} transform={`translate(${x} 214)`}>
      <circle cx="0" cy="6" r="6" />
      <path d="M0 12 V31 M-8 22 L0 17 L8 22 M-6 48 L0 31 L6 48" />
    </g>
  );
}

export function StickyHouse() {
  const trackRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    const svg = svgRef.current;
    if (!track || !svg) return;

    const strokes = Array.from(svg.querySelectorAll<SVGPathElement>("[data-draw]"));

    return onScrollFrame(() => {
      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrollable = Math.max(rect.height - vh, 1);
      // El dibujo empieza cuando la sección asoma, para no llegar a un lienzo vacío.
      const drawing = clamp01((vh * 0.75 - rect.top) / (vh * 0.75 + scrollable * 0.12));
      const p = clamp01(-rect.top / scrollable);

      for (const el of strokes) {
        const from = Number(el.dataset.from);
        const to = Number(el.dataset.to);
        el.style.strokeDashoffset = String(1 - clamp01((drawing - from) / (to - from)));
      }
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      const next = Math.min(STAGES.length - 1, Math.floor(p * STAGES.length));
      setStage((current) => (current === next ? current : next));
    });
  }, []);

  const sold = stage === 3;

  return (
    <div ref={trackRef} className="relative h-[250svh] sm:h-[270svh]">
      <div className="sticky top-0 flex h-svh items-center">
        <div className="mx-auto grid w-full max-w-[1240px] gap-5 px-6 pt-16 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16 lg:pt-12">
          <div>
            <div className="grid">
              {STAGES.map((s, i) => (
                <div
                  key={s.label}
                  aria-hidden={i !== stage}
                  className={cn(
                    "col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-brand motion-reduce:transition-none",
                    i === stage ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
                  )}
                >
                  <p className="mb-3 font-display text-[clamp(28px,5vw,46px)] leading-[1.1] text-white">{s.label}</p>
                  <p className="max-w-[34ch] text-[16px] leading-relaxed text-white/80 sm:text-[17px]">{s.text}</p>
                </div>
              ))}
            </div>
            {/* Cuatro tramos: se ve cuánto falta sin numerar los pasos. */}
            <div className="relative mt-6 max-w-[34ch] sm:mt-8" aria-hidden="true">
              <div className="h-0.5 w-full bg-white/20">
                <div ref={barRef} className="h-0.5 origin-left" style={{ transform: "scaleX(0)", background: CREAM }} />
              </div>
              <div className="absolute inset-0 flex justify-evenly">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-0.5 w-1.5 bg-brand" />
                ))}
              </div>
            </div>
          </div>

          <div className="order-first lg:order-last">
            <svg
              ref={svgRef}
              viewBox="0 0 400 300"
              role="img"
              aria-label="Ilustración de una casa de Zona Norte que pasa de en venta a vendida a medida que avanzás"
              className="mx-auto max-h-[40svh] w-full text-white/90 lg:max-h-[64svh]"
              strokeWidth="2.5"
            >
              {/* Plano de fondo, siempre visible: el dibujo se completa encima. */}
              <g {...line} opacity="0.16">
                {HOUSE.map((s) => (
                  <path key={s.d} d={s.d} />
                ))}
              </g>
              <g {...line}>
                {HOUSE.map((s) => (
                  <path key={s.d} d={s.d} data-draw="" data-from={s.from} data-to={s.to} pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1 }} />
                ))}
              </g>

              {/* Ventanas y puerta que se prenden al firmar */}
              <g fill={CREAM} className="transition-opacity duration-700 motion-reduce:transition-none" opacity={sold ? 0.45 : 0}>
                <rect x="115" y="165" width="42" height="42" />
                <rect x="237" y="165" width="42" height="42" />
                <rect x="179" y="201" width="38" height="60" />
              </g>

              {/* Cartel */}
              <g>
                <rect x="6" y="152" width="88" height="46" rx="3" fill={sold ? CREAM : "none"} stroke={sold ? CREAM : "currentColor"} className="transition-colors duration-500" />
                <text x="50" y="171" textAnchor="middle" fontSize="9" letterSpacing="1.5" fill={sold ? "#00385C" : "currentColor"} className="font-body">
                  DE PAOLA
                </text>
                <text x="50" y="188" textAnchor="middle" fontSize="14" fontWeight="600" fill={sold ? "#00385C" : CREAM} className="font-body">
                  {STAGES[stage].sign}
                </text>
              </g>

              {/* Visita y escritura: las personas en la puerta */}
              <Scene show={stage === 0 || sold}>
                <Person x={136} />
                <Person x={258} />
              </Scene>

              {/* Tasación: se mide la casa */}
              <Scene show={stage === 1}>
                <path d="M96 278 H296 M96 272 v12 M296 272 v12 M331 66 V150 M325 66 h12 M325 150 h12" {...line} stroke={CREAM} strokeWidth="1.8" />
                <rect x="172" y="269" width="48" height="18" className="fill-brand" />
                <text x="196" y="283" textAnchor="middle" fontSize="14" fill={CREAM} className="font-body">m²</text>
                <text x="343" y="113" fontSize="14" fill={CREAM} className="font-body">m²</text>
              </Scene>

              {/* Negociación: oferta y contraoferta */}
              <Scene show={stage === 2}>
                <path d="M34 78 h76 v30 h-48 l-10 10 v-10 h-18 Z" {...line} strokeWidth="1.8" />
                <text x="72" y="98" textAnchor="middle" fontSize="13" fill="currentColor" className="font-body">Oferta</text>
                <path d="M296 90 h96 v30 h-22 v10 l-10 -10 h-64 Z" {...line} stroke={CREAM} strokeWidth="1.8" />
                <text x="344" y="110" textAnchor="middle" fontSize="13" fill={CREAM} className="font-body">Contraoferta</text>
              </Scene>

              {/* Escritura: la llave */}
              <Scene show={sold}>
                <g {...line} stroke={CREAM} strokeWidth="3">
                  <circle cx="322" cy="104" r="13" />
                  <path d="M335 104 H372 M360 104 v10 M370 104 v13" />
                </g>
              </Scene>

              <g {...line} opacity="0.7">
                <circle cx="340" cy="36" r="13" />
                <path d="M340 14 v4 M340 54 v4 M318 36 h4 M358 36 h4 M325 21 l3 3 M352 48 l3 3 M355 21 l-3 3 M328 48 l-3 3" />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
