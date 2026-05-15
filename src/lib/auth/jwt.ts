import type { Role } from "@/lib/types";
import { SignJWT, jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET ?? "dev_secret_change_me");

export type SessionPayload = {
  sub: string;
  name: string;
  email: string;
  role: Role;
};

export async function signSession(payload: SessionPayload) {
  return await new SignJWT({
    name: payload.name,
    email: payload.email,
    role: payload.role
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    const sub = typeof payload.sub === "string" ? payload.sub : null;
    const name = typeof payload.name === "string" ? payload.name : null;
    const email = typeof payload.email === "string" ? payload.email : null;
    const role = payload.role === "admin" || payload.role === "owner" || payload.role === "customer" ? payload.role : null;
    if (!sub || !name || !email || !role) return null;
    return { sub, name, email, role };
  } catch {
    return null;
  }
}
