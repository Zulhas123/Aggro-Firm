import { NextResponse } from "next/server";
import { z } from "zod";
import { bootstrap } from "@/lib/bootstrap";
import { readDb, writeDb } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { newId } from "@/lib/id";
import type { Order, OrderAddressSnapshot } from "@/lib/types";

const schema = z.object({
  items: z
    .array(
      z.object({
        animalId: z.string().min(3),
        qty: z.number().int().min(1).max(10)
      })
    )
    .min(1),
  guest: z
    .object({
      name: z.string().min(2).max(80),
      email: z.string().email(),
      phone: z.string().min(7).max(30)
    })
    .optional(),
  address: z.object({
    fullName: z.string().min(2).max(80),
    phone: z.string().min(7).max(30),
    line1: z.string().min(3).max(120),
    line2: z.string().max(120).optional(),
    city: z.string().min(2).max(60),
    state: z.string().min(2).max(60),
    postalCode: z.string().min(3).max(20),
    country: z.string().min(2).max(60)
  })
});

function nowIso() {
  return new Date().toISOString();
}

export async function POST(req: Request) {
  await bootstrap();
  const session = await getSession();

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, message: "Invalid checkout payload." }, { status: 400 });

  if (!session && !parsed.data.guest) {
    return NextResponse.json({ ok: false, message: "Guest details required." }, { status: 400 });
  }

  const db = await readDb();
  const address: OrderAddressSnapshot = {
    fullName: parsed.data.address.fullName,
    phone: parsed.data.address.phone,
    line1: parsed.data.address.line1,
    line2: parsed.data.address.line2 || undefined,
    city: parsed.data.address.city,
    state: parsed.data.address.state,
    postalCode: parsed.data.address.postalCode,
    country: parsed.data.address.country
  };

  const orderIds: string[] = [];

  await writeDb((next) => {
    for (const item of parsed.data.items) {
      const animal = next.animals.find((a) => a.id === item.animalId && a.isActive);
      if (!animal) continue;
      if (typeof animal.listedPrice !== "number") continue;

      const order: Order = {
        id: newId("ord"),
        customerId: session?.sub,
        guest: session ? undefined : parsed.data.guest,
        animalId: animal.id,
        quantity: item.qty,
        unitPrice: animal.listedPrice,
        status: "pending",
        shippingAddress: address,
        createdAt: nowIso()
      };

      next.orders.push(order);
      next.invoices.push({
        id: newId("inv"),
        orderId: order.id,
        subtotal: order.quantity * order.unitPrice,
        tax: 0,
        total: order.quantity * order.unitPrice,
        paid: false,
        createdAt: nowIso()
      });
      orderIds.push(order.id);
    }
  });

  if (orderIds.length === 0) {
    return NextResponse.json({ ok: false, message: "No purchasable items (price must be listed)." }, { status: 400 });
  }

  return NextResponse.json({ ok: true, orderIds });
}
