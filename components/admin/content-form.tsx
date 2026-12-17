"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { PhotoField } from "@/components/admin/photo-field";
import { saveContent, type ContentKind, type ContentValues } from "@/app/admin/(dashboard)/contenido/actions";

export interface ContentField {
  name: string;
  label: string;
  type?: "text" | "textarea" | "photos" | "checkbox";
  hint?: string;
}

export function ContentForm({ kind, id, fields, initial }: { kind: ContentKind; id: string; fields: ContentField[]; initial: ContentValues }) {
  const [values, setValues] = useState(initial);
  const [status, setStatus] = useState<{ error?: string; saved?: boolean }>({});
  const [pending, startTransition] = useTransition();
  const set = (name: string, value: string | boolean) => {
    setStatus({});
    setValues((v) => ({ ...v, [name]: value }));
  };

  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const result = await saveContent(kind, id, values);
          setStatus(result.error ? { error: result.error } : { saved: true });
        });
      }}
    >
      {fields.map((field) => {
        const value = values[field.name];
        if (field.type === "checkbox") {
          return (
            <label key={field.name} className="flex cursor-pointer items-start gap-3 rounded-card border border-line p-3.5">
              <input type="checkbox" className="mt-0.5 size-5 shrink-0" checked={Boolean(value)} onChange={(e) => set(field.name, e.target.checked)} />
              <span>
                <span className="block text-sm font-medium text-ink">{field.label}</span>
                {field.hint && <span className="block text-xs text-ink-soft">{field.hint}</span>}
              </span>
            </label>
          );
        }
        if (field.type === "photos") {
          return <PhotoField key={field.name} label={field.label} hint={field.hint} multiple value={String(value ?? "")} onChange={(v) => set(field.name, v)} />;
        }
        return (
          <div key={field.name}>
            {field.type === "textarea" ? (
              <Textarea label={field.label} rows={4} value={String(value ?? "")} onChange={(e) => set(field.name, e.target.value)} />
            ) : (
              <Input label={field.label} value={String(value ?? "")} onChange={(e) => set(field.name, e.target.value)} />
            )}
            {field.hint && <p className="mt-1 text-xs">{field.hint}</p>}
          </div>
        );
      })}

      {status.error && <p role="alert" className="rounded-control border border-alert/50 bg-alert/10 px-3.5 py-2.5 text-sm text-ink">{status.error}</p>}
      <div className="flex items-center gap-3 border-t border-line pt-5">
        <Button type="submit" disabled={pending} className="min-h-11">{pending ? "Guardando…" : "Guardar"}</Button>
        {status.saved && <span role="status" className="text-sm text-success">Guardado. Ya se ve en la web ✓</span>}
      </div>
    </form>
  );
}
