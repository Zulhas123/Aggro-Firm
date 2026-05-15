"use server";

import { z } from "zod";
import { writeDb, readDb } from "@/lib/db";
import { bootstrap } from "@/lib/bootstrap";
import { newId } from "@/lib/id";
import { getSession } from "@/lib/auth/session";
import type { PriceInquiry } from "@/lib/types";

function nowIso() {
  return new Date().toISOString();
}

const inquirySchema = z.object({
  animalId: z.string().min(3),
  message: z.string().min(5).max(500),
  guestName: z.string().min(2).max(80).optional().or(z.literal("")),
  guestEmail: z.string().email().optional().or(z.literal(""))
});

export async function createInquiryAction(_prev: unknown, formData: FormData) {
  await bootstrap();
  const session = await getSession();
  const parsed = inquirySchema.safeParse({
    animalId: String(formData.get("animalId") ?? ""),
    message: String(formData.get("message") ?? ""),
    guestName: String(formData.get("guestName") ?? ""),
    guestEmail: String(formData.get("guestEmail") ?? "")
  });
  if (!parsed.success) return { ok: false, message: "Please write a message (min 5 chars)." };

  const inquiry: PriceInquiry = {
    id: newId("inq"),
    animalId: parsed.data.animalId,
    customerId: session?.sub,
    guestName: !session ? (parsed.data.guestName || undefined) : undefined,
    guestEmail: !session ? (parsed.data.guestEmail || undefined) : undefined,
    message: parsed.data.message,
    status: "open",
    createdAt: nowIso()
  };

  await writeDb((db) => {
    db.priceInquiries.push(inquiry);
  });

  return { ok: true, message: "Inquiry sent to owner." };
}

export async function createInquiryFormAction(formData: FormData) {
  await createInquiryAction(null, formData);
}
