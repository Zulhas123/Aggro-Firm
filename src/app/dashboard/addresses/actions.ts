"use server";

import { z } from "zod";
import { writeDb } from "@/lib/db";
import { bootstrap } from "@/lib/bootstrap";
import { requireRole } from "@/lib/auth/guards";
import { newId } from "@/lib/id";
import type { Address } from "@/lib/types";

function nowIso() {
  return new Date().toISOString();
}

const schema = z.object({
  label: z.string().min(2).max(40),
  fullName: z.string().min(2).max(80),
  phone: z.string().min(7).max(30),
  line1: z.string().min(3).max(120),
  line2: z.string().max(120).optional(),
  city: z.string().min(2).max(60),
  state: z.string().min(2).max(60),
  postalCode: z.string().min(3).max(20),
  country: z.string().min(2).max(60)
});

export async function addAddressAction(formData: FormData) {
  await bootstrap();
  const session = await requireRole(["customer"]);
  const parsed = schema.safeParse({
    label: String(formData.get("label") ?? ""),
    fullName: String(formData.get("fullName") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    line1: String(formData.get("line1") ?? ""),
    line2: String(formData.get("line2") ?? "") || undefined,
    city: String(formData.get("city") ?? ""),
    state: String(formData.get("state") ?? ""),
    postalCode: String(formData.get("postalCode") ?? ""),
    country: String(formData.get("country") ?? "")
  });
  if (!parsed.success) return;

  const address: Address = {
    id: newId("adr"),
    userId: session.sub,
    createdAt: nowIso(),
    ...parsed.data
  };

  await writeDb((db) => {
    db.addresses.push(address);
  });
}
