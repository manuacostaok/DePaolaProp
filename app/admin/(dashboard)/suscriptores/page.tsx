import { NewsletterSegment } from "@prisma/client";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { buttonVariants } from "@/components/ui/button";
import { formatShort } from "@/lib/dates";

const SEGMENT_LABELS: Record<NewsletterSegment, string> = { COMPRADOR: "Comprar", VENDEDOR: "Vender", INVERSOR: "Invertir" };

export default async function SubscribersPage() {
  if ((await getSession())?.role !== "ADMINISTRADOR") redirect("/admin");
  const subscribers = await prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="max-w-2xl">
      <PageHeader title="Suscriptores" subtitle="Quienes pidieron recibir novedades desde la web.">
        {subscribers.length > 0 && (
          <a href="/admin/suscriptores/excel" className={buttonVariants({ variant: "outline", className: "min-h-11" })}>Descargar Excel</a>
        )}
      </PageHeader>
      {subscribers.length === 0 ? (
        <EmptyState title="Todavía no hay suscriptores">Aparecen acá cuando alguien deja su email en Novedades.</EmptyState>
      ) : (
        <ul className="divide-y divide-line rounded-card border border-line bg-white">
          {subscribers.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
              <span className="break-all text-ink">{s.email}</span>
              <span className="text-ink-soft">{SEGMENT_LABELS[s.segment]} · {formatShort(s.createdAt)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
