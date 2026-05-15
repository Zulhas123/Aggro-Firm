"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { readDb } from "@/lib/db";
import { bootstrap } from "@/lib/bootstrap";
import { signSession } from "@/lib/auth/jwt";
import { sessionCookie } from "@/lib/auth/session";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export async function loginAction(_prevState: unknown, formData: FormData) {
  await bootstrap();

  const parsed = schema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? "")
  });

  if (!parsed.success) {
    return { ok: false, message: "Invalid email or password." };
  }

  const db = await readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase());
  if (!user) return { ok: false, message: "Invalid email or password." };

  const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!ok) return { ok: false, message: "Invalid email or password." };

  const token = await signSession({
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  });

  (await cookies()).set(sessionCookie.name, token, sessionCookie.options);
  redirect("/dashboard");
}
