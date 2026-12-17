"use client";

import { useState, useTransition } from "react";
import { LeadStatus } from "@prisma/client";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { LEAD_STATUS_LABELS } from "@/lib/labels";
import { updateLeadStatus, reassignLead, updateLeadNotes, scheduleVisit, cancelVisit } from "@/app/admin/(dashboard)/leads/actions";

export function LeadDetailForm({
  leadId,
  status,
  agentId,
  internalNotes,
  agentOptions,
  visit,
}: {
  leadId: string;
  status: LeadStatus;
  agentId: string | null;
  internalNotes: string;
  agentOptions: { value: string; label: string }[];
  visit: { when: string; confirmed: boolean } | null;
}) {
  const [notes, setNotes] = useState(internalNotes);
  const [savedNotes, setSavedNotes] = useState(internalNotes);
  const [when, setWhen] = useState(visit?.when ?? "");
  const [confirmed, setConfirmed] = useState(visit?.confirmed ?? false);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="grid gap-6">
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-ink">¿En qué está?</legend>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(LEAD_STATUS_LABELS) as LeadStatus[]).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={status === value}
              disabled={isPending}
              onClick={() => startTransition(() => updateLeadStatus(leadId, value))}
              className={cn(
                "min-h-11 rounded-control border px-3 text-sm transition-colors",
                status === value ? "border-brand bg-brand font-medium text-white" : "border-line bg-white text-ink hover:border-brand",
              )}
            >
              {LEAD_STATUS_LABELS[value]}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-3 border-t border-line pt-5">
        <Input label="Visita: día y hora" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
        <label className="flex min-h-10 items-center gap-2 text-sm text-ink">
          <input type="checkbox" className="size-5" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
          El cliente confirmó
        </label>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" className="min-h-10" disabled={!when || isPending} onClick={() => startTransition(() => scheduleVisit(leadId, when, confirmed))}>
            {visit ? "Actualizar visita" : "Agendar visita"}
          </Button>
          {visit && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isPending}
              onClick={() => {
                setWhen("");
                setConfirmed(false);
                startTransition(() => cancelVisit(leadId));
              }}
            >
              Quitar visita
            </Button>
          )}
        </div>
      </div>

      <div className="border-t border-line pt-5">
        <Textarea label="Notas internas" value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} placeholder="Qué hablaron, qué busca, cuándo volver a llamar…" />
        <Button
          type="button"
          size="sm"
          className="mt-2 min-h-10"
          disabled={isPending || notes === savedNotes}
          onClick={() =>
            startTransition(async () => {
              await updateLeadNotes(leadId, notes);
              setSavedNotes(notes);
            })
          }
        >
          {notes === savedNotes ? "Notas guardadas" : "Guardar notas"}
        </Button>
      </div>

      <div className="border-t border-line pt-5">
        <Select
          label="A cargo de"
          value={agentId ?? ""}
          placeholder="Sin asignar"
          options={agentOptions}
          onChange={(e) => startTransition(() => reassignLead(leadId, e.target.value))}
        />
      </div>
    </div>
  );
}
