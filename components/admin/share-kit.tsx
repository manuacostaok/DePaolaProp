"use client";

import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function CopyButton({ text, label, className }: { text: string; label: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2500);
  }

  return (
    <Button type="button" variant="outline" onClick={copy} className={`min-h-11 ${className ?? ""}`}>
      <span role="status">{state === "copied" ? "Copiado ✓" : state === "failed" ? "No se pudo copiar" : label}</span>
    </Button>
  );
}

/** Texto editable + acciones para publicarlo o mandarlo. */
export function ShareText({ initial, url }: { initial: string; url: string }) {
  const [text, setText] = useState(initial);
  const message = `${text}\n\n${url}`;

  return (
    <div className="grid gap-3">
      <Textarea label="Texto listo para publicar (podés editarlo)" value={text} onChange={(e) => setText(e.target.value)} rows={14} />
      <div className="flex flex-wrap gap-2">
        <CopyButton text={text} label="Copiar para Instagram" />
        <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "whatsapp", className: "min-h-11" })}>
          Mandar por WhatsApp
        </a>
        <CopyButton text={url} label="Copiar enlace" />
      </div>
    </div>
  );
}

export function PrintButton() {
  return (
    <Button type="button" onClick={() => window.print()} className="min-h-11 print:hidden">
      Imprimir o guardar PDF
    </Button>
  );
}
