import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { PageHeader } from "@/components/admin/ui";
import { InstagramManager } from "@/components/admin/instagram-manager";

export default async function InstagramPage() {
  if ((await getSession())?.role !== "ADMINISTRADOR") redirect("/admin");
  const posts = await prisma.instagramPost.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="max-w-2xl">
      <PageHeader title="Instagram en la web" subtitle="Las 6 últimas que cargues aparecen en el inicio. Mientras no haya ninguna, quedan las de muestra." />
      <InstagramManager posts={posts.map((p) => ({ id: p.id, url: p.url, imageUrl: p.imageUrl }))} />
    </div>
  );
}
