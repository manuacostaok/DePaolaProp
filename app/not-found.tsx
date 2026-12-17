import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Página no encontrada", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-24 text-center">
      <p className="mb-3 text-xs font-medium uppercase tracking-[0.1em] text-ink-soft">Error 404</p>
      <h1 className="mb-4 text-4xl text-brand-dark">Esta dirección no existe</h1>
      <p className="mb-8">Puede que la propiedad ya no esté publicada o que el enlace haya cambiado.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/propiedades" className={buttonVariants({})}>Ver propiedades</Link>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>Ir al inicio</Link>
      </div>
    </main>
  );
}
