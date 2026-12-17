"use client";

import { useState, useTransition } from "react";
import { addPost, removePost } from "@/app/admin/(dashboard)/instagram/actions";
import { PhotoField } from "@/components/admin/photo-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormError, useSubmit } from "@/components/ui/use-submit";

export function InstagramManager({ posts }: { posts: { id: string; url: string; imageUrl: string }[] }) {
  const [url, setUrl] = useState("");
  const [image, setImage] = useState("");
  const [confirming, setConfirming] = useState("");
  const [removing, startRemoving] = useTransition();
  const { submitting, error, run } = useSubmit();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (await run(() => addPost(url, image))) {
      setUrl("");
      setImage("");
    }
  }

  return (
    <>
      <form onSubmit={submit} className="flex flex-col gap-4 rounded-card border border-line bg-white p-4 sm:p-5">
        <Input label="Enlace de la publicación" type="url" inputMode="url" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.instagram.com/reel/…" />
        <PhotoField label="Foto de portada" hint="Una captura del reel o la foto del posteo. Vertical queda mejor." value={image} onChange={setImage} />
        <Button type="submit" disabled={submitting || !image} className="min-h-12">
          {submitting ? "Guardando…" : "Mostrar en la web"}
        </Button>
        <FormError message={error} />
      </form>

      {posts.length > 0 && (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {posts.map((post, i) => (
            <li key={post.id} className="overflow-hidden rounded-card border border-line bg-white">
              <a href={post.url} target="_blank" rel="noopener noreferrer" className="relative block aspect-[9/16] bg-bg-alt">
                {/* eslint-disable-next-line @next/next/no-img-element -- vista previa interna del panel */}
                <img src={post.imageUrl} alt={`Publicación ${i + 1}`} className="size-full object-cover" />
              </a>
              <div className="p-2 text-center">
                <p className="mb-1 text-xs text-ink-soft">{i < 6 ? "Se ve en el inicio" : "Guardada, no se muestra"}</p>
                <button
                  type="button"
                  disabled={removing}
                  onClick={() => (confirming === post.id ? startRemoving(() => removePost(post.id)) : setConfirming(post.id))}
                  onBlur={() => setConfirming("")}
                  className="min-h-11 w-full rounded-control text-sm font-semibold text-alert"
                >
                  {confirming === post.id ? "Sí, quitar" : "Quitar"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
