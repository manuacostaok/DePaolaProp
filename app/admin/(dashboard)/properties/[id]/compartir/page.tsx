import Link from "next/link";
import { loadShareable } from "@/lib/share-data";
import { instagramCaption } from "@/lib/share";
import { ShareText } from "@/components/admin/share-kit";
import { PageHeader, Panel } from "@/components/admin/ui";
import { QrCode } from "@/components/ui/qr-code";
import { buttonVariants } from "@/components/ui/button";

export default async function SharePropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { property, data, url } = await loadShareable(id);

  return (
    <div>
      <Link href={`/admin/properties/${id}`} className="mb-3 inline-flex min-h-10 items-center text-sm text-ink-soft">← Editar propiedad</Link>
      <PageHeader title="Compartir" subtitle={property.title} />

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <Panel title="Publicación">
          <ShareText initial={instagramCaption(data)} url={url} />
        </Panel>

        <Panel title="Cartel con QR" className="h-fit">
          <p className="mb-4 text-sm">Para el cartel de la puerta o la vidriera: quien pasa lo escanea y ve fotos y precio.</p>
          <QrCode value={url} label="Código QR de la ficha" className="mx-auto mb-4 size-44" />
          <Link href={`/admin/properties/${id}/cartel`} className={buttonVariants({ className: "min-h-11 w-full" })}>
            Armar cartel para imprimir
          </Link>
        </Panel>
      </div>
    </div>
  );
}
