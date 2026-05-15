"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { readDb, writeDb } from "@/lib/db";
import { bootstrap } from "@/lib/bootstrap";
import { newId } from "@/lib/id";
import { signSession } from "@/lib/auth/jwt";
import { sessionCookie } from "@/lib/auth/session";
import type { Role, User } from "@/lib/types";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z
    .string()
    .min(8)
    .regex(/[A-Z]/, "Must include an uppercase letter.")
    .regex(/[0-9]/, "Must include a number."),
  role: z.enum(["customer", "owner"])
});

function nowIso() {
  return new Date().toISOString();
}

export async function registerAction(_prevState: unknown, formData: FormData) {
  await bootstrap();

  const parsed = schema.safeParse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    role: String(formData.get("role") ?? "")
  });

  if (!parsed.success) {
    return { ok: false, message: "Please provide valid details." };
  }

  const db = await readDb();
  const exists = db.users.some((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase());
  if (exists) return { ok: false, message: "Email already registered." };

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const role = parsed.data.role as Role;

  const user: User = {
    id: newId("usr"),
    name: parsed.data.name,
    email: parsed.data.email,
    role,
    passwordHash,
    createdAt: nowIso()
  };

  await writeDb((next) => {
    next.users.push(user);
  });

  const token = await signSession({
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  });

  (await cookies()).set(sessionCookie.name, token, sessionCookie.options);
  redirect("/dashboard");
}
