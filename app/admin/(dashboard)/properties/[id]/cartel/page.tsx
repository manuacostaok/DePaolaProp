import Link from "next/link";
import { loadShareable } from "@/lib/share-data";
import { highlights } from "@/lib/share";
import { PrintButton } from "@/components/admin/share-kit";
import { QrCode } from "@/components/ui/qr-code";
import { formatPrice } from "@/lib/format";
import { SITE } from "@/lib/nav";

export default async function PropertyFlyerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { property, data, url } = await loadShareable(id);
  const cover = property.images[0]?.url;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/admin/properties/${id}/compartir`} className="inline-flex min-h-10 items-center text-sm text-ink-soft">← Compartir</Link>
        <PrintButton />
      </div>

      {/* Hoja A4 */}
      <article className="mx-auto flex aspect-[210/297] w-full max-w-[640px] flex-col overflow-hidden rounded-card border border-line bg-white print:max-w-none print:rounded-none print:border-0 print:[print-color-adjust:exact]">
        <header className="bg-brand-dark px-[6%] py-[3%] text-center">
          <p className="font-display text-[clamp(20px,5vw,40px)] uppercase tracking-[0.08em] text-white">
            {data.operationType === "VENTA" ? "En venta" : "En alquiler"}
          </p>
        </header>
        <div className="min-h-0 flex-1 bg-bg-alt">
          {cover && (
            // eslint-disable-next-line @next/next/no-img-element -- hoja de impresión, se necesita el archivo original
            <img src={cover} alt={data.title} className="size-full object-cover" />
          )}
        </div>
        <div className="px-[6%] py-[4%]">
          <h1 className="text-[clamp(17px,3.6vw,28px)] leading-tight text-brand-dark">{data.title}</h1>
          <p className="mt-1 text-[clamp(12px,2.2vw,16px)]">{data.address ?? data.zone}</p>
          <p className="mt-2 font-display text-[clamp(22px,4.6vw,36px)] text-ink">
            {data.price ? formatPrice(data.price, data.currency) : "Consultar valor"}
          </p>
          <p className="mt-1 text-[clamp(11px,2vw,15px)] text-ink">{highlights(data).slice(0, 6).join(" · ")}</p>
        </div>
        <footer className="flex items-center gap-[4%] border-t border-line px-[6%] py-[4%]">
          <QrCode value={url} label="Código QR de la ficha" className="aspect-square w-[24%] shrink-0" />
          <div>
            <p className="font-display text-[clamp(16px,3vw,24px)] text-brand-dark">Escaneá y mirá todas las fotos</p>
            <p className="text-[clamp(12px,2.2vw,16px)] text-ink">WhatsApp {SITE.whatsapp.replace("+549", "")}</p>
            <p className="text-[clamp(10px,1.8vw,13px)]">{SITE.name} · {SITE.legalId}</p>
          </div>
        </footer>
      </article>
    </div>
  );
}
