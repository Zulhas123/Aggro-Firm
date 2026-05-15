"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/app/register/actions";

export default function RegisterPage() {
  const [state, action, pending] = useActionState(registerAction, null);

  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 px-4 py-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Register</h1>
        <p className="text-sm text-slate-600">
          Create a customer or owner account.
        </p>
      </header>

      <form action={action} className="rounded-xl border bg-white p-5">
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">Name</span>
            <input className="rounded-lg border px-3 py-2" name="name" required />
          </label>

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
              minLength={8}
            />
            <span className="text-xs text-slate-500">
              Min 8 chars, include 1 uppercase and 1 number.
            </span>
          </label>

          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">Account type</span>
            <select className="rounded-lg border px-3 py-2" name="role" defaultValue="customer">
              <option value="customer">Customer</option>
              <option value="owner">Owner</option>
            </select>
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
            {pending ? "Creating..." : "Create account"}
          </button>
        </div>
      </form>

      <div className="text-sm text-slate-700">
        Already have an account?{" "}
        <Link className="font-semibold underline" href="/login">
          Login
        </Link>
      </div>
    </main>
  );
}

