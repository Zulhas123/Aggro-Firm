import { cookies } from "next/headers";
import { verifySession } from "@/lib/auth/jwt";
import { bootstrap } from "@/lib/bootstrap";

const cookieName = "aggro_session";

export async function getSession() {
  await bootstrap();
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  return await verifySession(token);
}

export const sessionCookie = {
  name: cookieName,
  options: {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/"
  }
};
