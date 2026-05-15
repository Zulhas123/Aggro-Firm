"use server";

import { z } from "zod";
import { bootstrap } from "@/lib/bootstrap";
import { getSession } from "@/lib/auth/session";
import { writeDb } from "@/lib/db";

function nowIso() {
  return new Date().toISOString();
}

const schema = z.object({
  inquiryId: z.string().min(3),
  offeredPrice: z.coerce.number().positive().int()
});

export async function answerInquiryAction(formData: FormData) {
  await bootstrap();
  const session = await getSession();
  if (!session) return;
  if (session.role !== "owner" && session.role !== "admin") return;

  const parsed = schema.safeParse({
    inquiryId: String(formData.get("inquiryId") ?? ""),
    offeredPrice: String(formData.get("offeredPrice") ?? "")
  });
  if (!parsed.success) return;

  await writeDb((db) => {
    const inquiry = db.priceInquiries.find((i) => i.id === parsed.data.inquiryId);
    if (!inquiry) return;
    const animal = db.animals.find((a) => a.id === inquiry.animalId);
    if (!animal) return;
    if (session.role !== "admin" && animal.ownerId !== session.sub) return;

    inquiry.offeredPrice = parsed.data.offeredPrice;
    inquiry.status = "answered";
    inquiry.answeredAt = nowIso();

    if (typeof animal.listedPrice !== "number") {
      animal.listedPrice = parsed.data.offeredPrice;
    }
  });

}
