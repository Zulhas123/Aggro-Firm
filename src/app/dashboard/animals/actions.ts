"use server";

import { z } from "zod";
import { bootstrap } from "@/lib/bootstrap";
import { getSession } from "@/lib/auth/session";
import { writeDb } from "@/lib/db";
import { newId } from "@/lib/id";
import type { Animal } from "@/lib/types";

function nowIso() {
  return new Date().toISOString();
}

const addSchema = z.object({
  type: z.enum(["goru", "goat", "chagol", "dumba", "uot", "bara", "other"]),
  title: z.string().min(3).max(80),
  description: z.string().min(10).max(400),
  imageUrl: z.string().url(),
  videoUrl: z.string().url().optional().or(z.literal("")),
  listedPrice: z.string().optional()
});

export async function addAnimalAction(formData: FormData) {
  await bootstrap();
  const session = await getSession();
  if (!session) return;
  if (session.role !== "owner" && session.role !== "admin") {
    return;
  }

  const parsed = addSchema.safeParse({
    type: String(formData.get("type") ?? ""),
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    imageUrl: String(formData.get("imageUrl") ?? ""),
    videoUrl: String(formData.get("videoUrl") ?? "") || undefined,
    listedPrice: formData.get("listedPrice") ? String(formData.get("listedPrice")) : undefined
  });
  if (!parsed.success) return;

  const price =
    parsed.data.listedPrice && parsed.data.listedPrice.trim().length > 0
      ? Number(parsed.data.listedPrice)
      : undefined;
  if (typeof price === "number" && (!Number.isFinite(price) || price <= 0)) {
    return;
  }

  const animal: Animal = {
    id: newId("anm"),
    type: parsed.data.type,
    title: parsed.data.title,
    description: parsed.data.description,
    imageUrl: parsed.data.imageUrl,
    videoUrl: parsed.data.videoUrl || undefined,
    listedPrice: typeof price === "number" ? Math.round(price) : undefined,
    ownerId: session.sub,
    isActive: true,
    createdAt: nowIso()
  };

  await writeDb((db) => {
    db.animals.push(animal);
  });

}

const toggleSchema = z.object({
  animalId: z.string().min(3)
});

export async function toggleAnimalActiveAction(formData: FormData) {
  await bootstrap();
  const session = await getSession();
  if (!session) return;
  const parsed = toggleSchema.safeParse({ animalId: String(formData.get("animalId") ?? "") });
  if (!parsed.success) return;

  await writeDb((db) => {
    const animal = db.animals.find((a) => a.id === parsed.data.animalId);
    if (!animal) return;
    if (session.role !== "admin" && animal.ownerId !== session.sub) return;
    animal.isActive = !animal.isActive;
  });

}
