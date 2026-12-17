"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { updateLeadStatus } from "@/app/admin/(dashboard)/leads/actions";

export function MarkContacted({ leadId }: { leadId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="min-h-10"
      disabled={pending}
      onClick={() => startTransition(() => updateLeadStatus(leadId, "CONTACTADO"))}
    >
      {pending ? "Guardando…" : "Ya lo contacté"}
    </Button>
  );
}
