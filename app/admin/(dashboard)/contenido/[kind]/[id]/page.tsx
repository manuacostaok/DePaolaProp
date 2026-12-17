import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ContentForm, type ContentField } from "@/components/admin/content-form";
import { PageHeader, Panel } from "@/components/admin/ui";
import { buttonVariants } from "@/components/ui/button";
import type { ContentKind, ContentValues } from "@/app/admin/(dashboard)/contenido/actions";

interface Editor {
  title: string;
  url: string;
  fields: ContentField[];
  initial: ContentValues;
}

async function loadEditor(kind: string, id: string): Promise<Editor | null> {
  if (kind === "zona") {
    const z = await prisma.neighborhood.findUnique({ where: { id } });
    if (!z) return null;
    return {
      title: z.name,
      url: `/zonas/${z.slug}`,
      fields: [
        { name: "description", label: `Cómo es vivir en ${z.name}`, type: "textarea" },
        { name: "lifestyleContent", label: "Vida de barrio", type: "textarea" },
        { name: "transportContent", label: "Transporte", type: "textarea" },
        { name: "schoolsContent", label: "Colegios", type: "textarea" },
        { name: "approved", label: "Texto revisado", hint: "Marcalo cuando lo hayas leído y esté bien.", type: "checkbox" },
      ],
      initial: {
        description: z.description,
        lifestyleContent: z.lifestyleContent ?? "",
        transportContent: z.transportContent ?? "",
        schoolsContent: z.schoolsContent ?? "",
        approved: !z.needsReview,
      },
    };
  }
  if (kind === "emprendimiento") {
    const d = await prisma.development.findUnique({
      where: { id },
      include: { images: { orderBy: { order: "asc" } }, amenities: true },
    });
    if (!d) return null;
    return {
      title: d.name,
      url: `/emprendimientos/${d.slug}`,
      fields: [
        { name: "photos", label: "Fotos", hint: "Renders, obra, amenities. La primera es la portada.", type: "photos" },
        { name: "name", label: "Nombre" },
        { name: "tagline", label: "Frase corta" },
        { name: "description", label: "Descripción", type: "textarea" },
        { name: "financing", label: "Financiación", hint: "Anticipo, cuotas, plazos. Solo condiciones confirmadas.", type: "textarea" },
        { name: "unitTypes", label: "Tipos de unidad", hint: "Ej: monoambientes, 2 y 3 ambientes" },
        { name: "totalUnits", label: "Cantidad de unidades" },
        { name: "amenities", label: "Amenities", hint: "Separados por coma" },
        { name: "address", label: "Dirección" },
      ],
      initial: {
        photos: d.images.map((i) => i.url).join("\n"),
        name: d.name,
        tagline: d.tagline ?? "",
        description: d.description,
        financing: d.financing ?? "",
        unitTypes: d.unitTypes ?? "",
        totalUnits: d.totalUnits?.toString() ?? "",
        amenities: d.amenities.map((a) => a.label).join(", "),
        address: d.address ?? "",
      },
    };
  }
  if (kind === "sucursal") {
    const o = await prisma.office.findUnique({ where: { id } });
    if (!o) return null;
    return {
      title: o.name,
      url: "/sucursales",
      fields: [
        { name: "name", label: "Nombre" },
        { name: "address", label: "Dirección" },
        { name: "phone", label: "Teléfono" },
        { name: "whatsapp", label: "WhatsApp" },
        { name: "email", label: "Email" },
        { name: "hours", label: "Horarios" },
      ],
      initial: { name: o.name, address: o.address, phone: o.phone ?? "", whatsapp: o.whatsapp ?? "", email: o.email ?? "", hours: o.hours ?? "" },
    };
  }
  return null;
}

export default async function EditContentPage({ params }: { params: Promise<{ kind: string; id: string }> }) {
  if ((await getSession())?.role !== "ADMINISTRADOR") redirect("/admin");
  const { kind, id } = await params;
  const editor = await loadEditor(kind, id);
  if (!editor) notFound();

  return (
    <div className="max-w-2xl">
      <Link href="/admin/contenido" className="mb-3 inline-flex min-h-10 items-center text-sm text-ink-soft">← Zonas y Campus</Link>
      <PageHeader title={editor.title}>
        <Link href={editor.url} className={buttonVariants({ variant: "outline", size: "sm", className: "min-h-10" })}>Ver en la web</Link>
      </PageHeader>
      <Panel>
        <ContentForm kind={kind as ContentKind} id={id} fields={editor.fields} initial={editor.initial} />
      </Panel>
    </div>
  );
}
