"use client";

import { useRef, useState } from "react";

const MAX_SIDE = 1600;

// Achica la foto en el navegador antes de subirla: una foto de celular de 5 MB
// queda en unos 250 KB sin que se note.
async function compress(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  let side = MAX_SIDE;
  for (const quality of [0.82, 0.74, 0.66]) {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (blob && blob.size < 1_200_000) return blob;
    side = Math.round(side * 0.8);
  }
  throw new Error("La foto es demasiado grande.");
}

async function upload(file: File) {
  const body = new FormData();
  body.append("file", await compress(file), "foto.jpg");
  const response = await fetch("/admin/subir", { method: "POST", body });
  const json = await response.json();
  if (!response.ok) throw new Error(json.error ?? "No se pudo subir la foto.");
  return json.url as string;
}

export interface PhotoFieldProps {
  label: string;
  hint?: string;
  /** URLs separadas por salto de línea; la primera es la portada. */
  value: string;
  onChange: (value: string) => void;
  multiple?: boolean;
}

export function PhotoField({ label, hint, value, onChange, multiple = false }: PhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const urls = value.split("\n").map((u) => u.trim()).filter(Boolean);

  const emit = (next: string[]) => onChange(next.join("\n"));

  async function add(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, multiple ? 20 : 1);
    setError("");
    setBusy(list.length);
    const added: string[] = [];
    for (const file of list) {
      try {
        added.push(await upload(file));
      } catch (e) {
        setError(e instanceof Error ? e.message : "No se pudo subir la foto.");
      }
      setBusy((n) => n - 1);
    }
    if (added.length) emit(multiple ? [...urls, ...added] : added);
    if (inputRef.current) inputRef.current.value = "";
  }

  function move(index: number, delta: number) {
    const next = [...urls];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item);
    emit(next);
  }

  const control = "flex size-9 items-center justify-center rounded-control bg-white/95 text-base text-ink shadow-soft disabled:opacity-30";

  return (
    <div>
      <p className="text-sm font-medium text-ink">{label}</p>
      {hint && <p className="mb-2 text-xs text-ink-soft">{hint}</p>}

      {urls.length > 0 && (
        <ul className="mb-3 mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {urls.map((url, i) => (
            <li key={`${url}-${i}`} className="overflow-hidden rounded-card border border-line bg-white">
              <div className="relative aspect-[4/3] bg-bg-alt">
                {/* eslint-disable-next-line @next/next/no-img-element -- vista previa interna del panel */}
                <img src={url} alt={`Foto ${i + 1}`} className="size-full object-cover" />
                {multiple && i === 0 && (
                  <span className="absolute left-2 top-2 rounded-[3px] bg-brand px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                    Portada
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-1 bg-bg-alt/60 p-1.5">
                {multiple ? (
                  <div className="flex gap-1">
                    <button type="button" className={control} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Mover foto ${i + 1} antes`}>←</button>
                    <button type="button" className={control} disabled={i === urls.length - 1} onClick={() => move(i, 1)} aria-label={`Mover foto ${i + 1} después`}>→</button>
                  </div>
                ) : (
                  <span />
                )}
                <button type="button" className={control} onClick={() => emit(urls.filter((_, j) => j !== i))} aria-label={`Quitar foto ${i + 1}`}>✕</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); add(e.dataTransfer.files); }}
        disabled={busy > 0}
        className={`mt-2 flex min-h-24 w-full flex-col items-center justify-center gap-1 rounded-card border-2 border-dashed px-4 py-5 text-center transition-colors ${
          dragging ? "border-brand bg-brand-tint" : "border-line bg-white hover:border-brand"
        }`}
      >
        <span className="text-sm font-semibold text-brand-dark">
          {busy > 0 ? `Subiendo ${busy} ${busy === 1 ? "foto" : "fotos"}…` : !multiple ? (urls.length ? "Cambiar foto" : "Agregar foto") : "Agregar fotos"}
        </span>
        <span className="text-xs text-ink-soft">Sacá una con la cámara o elegila de tu galería</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="sr-only"
        aria-label={label}
        onChange={(e) => add(e.target.files)}
      />
      {error && <p role="alert" className="mt-2 text-sm text-alert">{error}</p>}
    </div>
  );
}
