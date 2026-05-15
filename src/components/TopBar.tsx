import Link from "next/link";
import type { SessionPayload } from "@/lib/auth/jwt";

export function TopBar({ session }: { session: SessionPayload | null }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-3 text-white">
      <div className="flex items-center gap-3">
        <div className="text-sm font-semibold">Dashboard</div>
        <Link className="hidden rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-sm hover:bg-white/10 sm:inline-block" href="/animals">
          Animals
        </Link>
        <Link className="hidden rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-sm hover:bg-white/10 sm:inline-block" href="/dashboard/cart">
          Cart
        </Link>
      </div>
      <div className="flex items-center gap-3 text-sm text-slate-100">
        {session ? (
          <>
            <div className="hidden sm:block">
              {session.name} · <span className="capitalize">{session.role}</span>
            </div>
            <Link className="rounded-md border border-white/15 bg-white/5 px-3 py-1.5 hover:bg-white/10" href="/logout">
              Logout
            </Link>
          </>
        ) : (
          <>
            <Link className="rounded-md border border-white/15 bg-white/5 px-3 py-1.5 hover:bg-white/10" href="/login">
              Login
            </Link>
            <Link className="rounded-md bg-white px-3 py-1.5 font-semibold text-slate-900 hover:bg-slate-100" href="/register">
              Register
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
