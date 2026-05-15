import bcrypt from "bcryptjs";
import { newId } from "@/lib/id";
import { writeDb, readDb } from "@/lib/db";
import type { Role, User, Animal, AnimalType } from "@/lib/types";

function nowIso() {
  return new Date().toISOString();
}

async function ensureUser(email: string, name: string, role: Role, password: string) {
  const passwordHash = await bcrypt.hash(password, 10);
  await writeDb((db) => {
    const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) return;
    const user: User = {
      id: newId("usr"),
      name,
      email,
      role,
      passwordHash,
      createdAt: nowIso()
    };
    db.users.push(user);
  });
}

async function ensureAnimals() {
  const db = await readDb();
  const owner = db.users.find((u) => u.role === "owner");
  if (!owner) return;
  if (db.animals.length > 0) return;

  const catalog: Array<{
    type: AnimalType;
    titleBase: string;
    imageUrl: string;
    basePrice: number;
  }> = [
    {
      type: "goru",
      titleBase: "Healthy Cow (Goru)",
      imageUrl:
        "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=1600&q=80",
      basePrice: 1100
    },
    {
      type: "goat",
      titleBase: "Goat",
      imageUrl:
        "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=1600&q=80",
      basePrice: 220
    },
    {
      type: "chagol",
      titleBase: "Chagol",
      imageUrl:
        "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=1600&q=80",
      basePrice: 180
    },
    {
      type: "dumba",
      titleBase: "Dumba (Sheep)",
      imageUrl:
        "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=1600&q=80",
      basePrice: 260
    },
    {
      type: "uot",
      titleBase: "Uot (Camel)",
      imageUrl:
        "https://images.unsplash.com/photo-1508261305436-7b3d3c5e1f68?auto=format&fit=crop&w=1600&q=80",
      basePrice: 900
    },
    {
      type: "bara",
      titleBase: "Bara (Buffalo)",
      imageUrl:
        "https://images.unsplash.com/photo-1552410260-0fd9b577afa6?auto=format&fit=crop&w=1600&q=80",
      basePrice: 1300
    }
  ];

  const animals: Animal[] = [];
  for (const entry of catalog) {
    for (let i = 1; i <= 25; i++) {
      const listedPrice = i % 7 === 0 ? undefined : entry.basePrice + i * 5;
      animals.push({
        id: newId("anm"),
        type: entry.type,
        title: `${entry.titleBase} #${i}`,
        description: "Vaccinated and healthy. Contact for delivery options and details.",
        imageUrl: entry.imageUrl,
        videoUrl: i % 9 === 0 ? "https://www.youtube.com/watch?v=QmZpXoU5XWg" : undefined,
        listedPrice,
        ownerId: owner.id,
        isActive: true,
        createdAt: nowIso()
      });
    }
  }

  await writeDb((next) => {
    if (next.animals.length === 0) next.animals.push(...animals);
  });
}

export async function ensureSeedData() {
  await ensureUser("admin@aggro.local", "Admin", "admin", "Admin@123");
  await ensureUser("owner@aggro.local", "Owner One", "owner", "Owner@123");
  await ensureUser("customer@aggro.local", "Customer One", "customer", "Customer@123");
  await ensureAnimals();
}
