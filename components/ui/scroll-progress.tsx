"use client";

import { useEffect, useRef } from "react";
import { clamp01, onScrollFrame } from "@/lib/scroll-frame";

// Progreso de lectura: solo un trazo fino arriba de todo. Sin marcador, para
// que nada pase por encima del logo centrado. mix-blend-difference lo hace
// legible sobre el video del hero y sobre el header crema.
export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return onScrollFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? clamp01(window.scrollY / max) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
    });
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[55] mix-blend-difference">
      <div ref={barRef} className="h-[2px] origin-left bg-white will-change-transform" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
