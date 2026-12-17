import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { requirePageSession } from "@/lib/session";

export default async function AdminInsightsPage() {
  await requirePageSession();
  const articles = await prisma.article.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-2xl">
      <PageHeader title="Novedades" subtitle="Las notas que se leen en la web.">
        <Link href="/admin/insights/new" className={buttonVariants({ className: "min-h-11" })}>+ Nueva</Link>
      </PageHeader>

      {articles.length === 0 ? (
        <EmptyState title="No hay artículos todavía">Escribí el primero con «+ Nueva».</EmptyState>
      ) : (
        <ul className="divide-y divide-line rounded-card border border-line bg-white">
          {articles.map((article) => (
            <li key={article.id}>
              <Link href={`/admin/insights/${article.id}`} className="block px-4 py-3 hover:bg-brand-tint/40">
                <span className="block font-medium text-ink">{article.title}</span>
                <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[13px] text-ink-soft">
                  {article.category.name}
                  <Badge variant={article.publishedAt ? "outline" : "alert"}>{article.publishedAt ? "Publicado" : "Borrador"}</Badge>
                  {article.isSample && <Badge variant="outline">Ejemplo</Badge>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
