import type { Metadata } from "next";
import { SITE } from "@/lib/nav";

export const metadata: Metadata = {
  title: "Privacidad",
  description: "Qué datos pedimos en los formularios de De Paola Propiedades, para qué los usamos y cómo pedir que los borremos.",
  alternates: { canonical: "/privacidad" },
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="mb-6 text-4xl text-brand-dark">Tus datos</h1>
      <div className="flex flex-col gap-6">
        <section>
          <h2 className="mb-2 text-xl">Qué pedimos</h2>
          <p>Tu nombre y un WhatsApp o email. En algunos formularios, además, qué estás buscando o datos de la propiedad que querés tasar, y en los eventos, cuántas personas te acompañan.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl">Para qué los usamos</h2>
          <p>Para responder tu consulta, coordinar visitas y organizar los eventos a los que te anotes. No los vendemos ni los compartimos con terceros para publicidad.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl">Verlos, corregirlos o borrarlos</h2>
          <p>
            Escribinos a <a className="text-brand underline" href="mailto:contacto@depaolapropiedades.com">contacto@depaolapropiedades.com</a> o por{" "}
            <a className="text-brand underline" href={`https://wa.me/${SITE.whatsapp.replace(/\D/g, "")}`}>WhatsApp</a> y lo resolvemos. La Ley 25.326 de Protección de Datos Personales te da derecho a acceder, rectificar y suprimir tus datos.
          </p>
        </section>
      </div>
    </main>
  );
}
