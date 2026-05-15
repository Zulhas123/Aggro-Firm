"use server";

import { z } from "zod";
import { bootstrap } from "@/lib/bootstrap";
import { getSession } from "@/lib/auth/session";
import { writeDb } from "@/lib/db";
import { newId } from "@/lib/id";
import type { Delivery } from "@/lib/types";

function nowIso() {
  return new Date().toISOString();
}

const schema = z.object({
  orderId: z.string().min(3),
  status: z.enum(["queued", "out_for_delivery", "delivered", "failed"]),
  trackingCode: z.string().max(40).optional().or(z.literal("")),
  eta: z.string().max(40).optional().or(z.literal(""))
});

export async function upsertDeliveryAction(formData: FormData) {
  await bootstrap();
  const session = await getSession();
  if (!session || session.role !== "admin") return;

  const parsed = schema.safeParse({
    orderId: String(formData.get("orderId") ?? ""),
    status: String(formData.get("status") ?? ""),
    trackingCode: String(formData.get("trackingCode") ?? ""),
    eta: String(formData.get("eta") ?? "")
  });
  if (!parsed.success) return;

  await writeDb((db) => {
    const order = db.orders.find((o) => o.id === parsed.data.orderId);
    if (!order) return;

    const existing = db.deliveries.find((d) => d.orderId === parsed.data.orderId);
    const updatedAt = nowIso();
    if (existing) {
      existing.status = parsed.data.status;
      existing.trackingCode = parsed.data.trackingCode || undefined;
      existing.eta = parsed.data.eta || undefined;
      existing.updatedAt = updatedAt;
      return;
    }

    const delivery: Delivery = {
      id: newId("dlv"),
      orderId: parsed.data.orderId,
      status: parsed.data.status,
      trackingCode: parsed.data.trackingCode || undefined,
      eta: parsed.data.eta || undefined,
      createdAt: updatedAt,
      updatedAt
    };
    db.deliveries.push(delivery);
  });

}
