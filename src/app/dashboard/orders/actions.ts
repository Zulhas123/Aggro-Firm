"use server";

import { z } from "zod";
import { bootstrap } from "@/lib/bootstrap";
import { getSession } from "@/lib/auth/session";
import { writeDb } from "@/lib/db";

const schema = z.object({
  orderId: z.string().min(3),
  status: z.enum(["pending", "confirmed", "shipped", "delivered", "cancelled"])
});

export async function updateOrderStatusAction(formData: FormData) {
  await bootstrap();
  const session = await getSession();
  if (!session || session.role !== "admin") return;
  const parsed = schema.safeParse({
    orderId: String(formData.get("orderId") ?? ""),
    status: String(formData.get("status") ?? "")
  });
  if (!parsed.success) return;

  await writeDb((db) => {
    const order = db.orders.find((o) => o.id === parsed.data.orderId);
    if (!order) return;
    order.status = parsed.data.status;
  });

}
