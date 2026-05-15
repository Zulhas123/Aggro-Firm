"use server";

import { z } from "zod";
import { bootstrap } from "@/lib/bootstrap";
import { getSession } from "@/lib/auth/session";
import { writeDb } from "@/lib/db";

function nowIso() {
  return new Date().toISOString();
}

const schema = z.object({
  invoiceId: z.string().min(3)
});

export async function markInvoicePaidAction(formData: FormData) {
  await bootstrap();
  const session = await getSession();
  if (!session || session.role !== "admin") return;

  const parsed = schema.safeParse({ invoiceId: String(formData.get("invoiceId") ?? "") });
  if (!parsed.success) return;

  await writeDb((db) => {
    const inv = db.invoices.find((i) => i.id === parsed.data.invoiceId);
    if (!inv) return;
    inv.paid = true;
    inv.paidAt = nowIso();
  });

}
