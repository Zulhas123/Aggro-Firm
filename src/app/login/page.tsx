"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "@/app/login/actions";

export default function LoginPage() {
  const [state, action, pending] = useActionState(loginAction, null);

  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 px-4 py-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Login</h1>
        <p className="text-sm text-slate-600">
          Sign in to access your dashboard.
        </p>
      </header>

      <form action={action} className="rounded-xl border bg-white p-5">
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">Email</span>
            <input
              className="rounded-lg border px-3 py-2"
              name="email"
              type="email"
              required
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">Password</span>
            <input
              className="rounded-lg border px-3 py-2"
              name="password"
              type="password"
              required
            />
          </label>

          {state && !state.ok ? (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {state.message}
            </div>
          ) : null}

          <button
            className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
            disabled={pending}
            type="submit"
          >
            {pending ? "Signing in..." : "Sign in"}
          </button>
        </div>
      </form>

      <div className="text-sm text-slate-700">
        No account?{" "}
        <Link className="font-semibold underline" href="/register">
          Register
        </Link>
      </div>
    </main>
  );
}

