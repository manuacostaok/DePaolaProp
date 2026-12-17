import Image from "next/image";
import { cn } from "@/lib/cn";
import { dayNumber, monthShort } from "@/lib/dates";

/** Imagen del evento o, si no hay, una portada tipográfica con la fecha. */
export function EventCover({ imageUrl, title, startsAt, className, sizes }: { imageUrl: string | null; title: string; startsAt: Date; className?: string; sizes: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-brand-dark", className)}>
      {imageUrl ? (
        <Image src={imageUrl} alt={title} fill sizes={sizes} className="object-cover" />
      ) : (
        <div aria-hidden="true" className="flex size-full flex-col items-center justify-center text-white">
          <span className="font-display text-[clamp(56px,14vw,120px)] leading-none">{dayNumber(startsAt)}</span>
          <span className="mt-1 text-sm uppercase tracking-[0.3em] text-white/70">{monthShort(startsAt)}</span>
        </div>
      )}
    </div>
  );
}
