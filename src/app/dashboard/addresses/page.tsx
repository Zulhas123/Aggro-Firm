import Link from "next/link";
import { bootstrap } from "@/lib/bootstrap";
import { readDb } from "@/lib/db";
import { addAddressAction } from "@/app/dashboard/addresses/actions";
import { getSession } from "@/lib/auth/session";

export default async function AddressesPage() {
  await bootstrap();
  const session = await getSession();
  if (!session || session.role !== "customer") {
    return (
      <main className="mx-auto max-w-3xl">
        <div className="rounded-xl border bg-white p-4 text-sm text-slate-700">
          Login as <span className="font-semibold">customer</span> to save addresses. Guest checkout collects address during checkout.
          <div className="mt-3">
            <Link className="font-semibold underline" href="/login">
              Login
            </Link>
          </div>
        </div>
      </main>
    );
  }
  const db = await readDb();
  const addresses = db.addresses.filter((a) => a.userId === session.sub);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4">
      <h1 className="text-xl font-semibold">My Addresses</h1>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <section className="rounded-xl border bg-white p-4">
          <div className="text-sm font-semibold">Add new address</div>
          <form action={addAddressAction} className="mt-3 grid grid-cols-1 gap-3 text-sm">
            <input className="rounded-lg border px-3 py-2" name="label" placeholder="Label (Home, Farm...)" required />
            <input className="rounded-lg border px-3 py-2" name="fullName" placeholder="Full name" required />
            <input className="rounded-lg border px-3 py-2" name="phone" placeholder="Phone" required />
            <input className="rounded-lg border px-3 py-2" name="line1" placeholder="Address line 1" required />
            <input className="rounded-lg border px-3 py-2" name="line2" placeholder="Address line 2 (optional)" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input className="rounded-lg border px-3 py-2" name="city" placeholder="City" required />
              <input className="rounded-lg border px-3 py-2" name="state" placeholder="State" required />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input className="rounded-lg border px-3 py-2" name="postalCode" placeholder="Postal code" required />
              <input className="rounded-lg border px-3 py-2" name="country" placeholder="Country" defaultValue="USA" required />
            </div>
            <button className="rounded-lg bg-slate-900 px-3 py-2 font-semibold text-white" type="submit">
              Save address
            </button>
            <p className="text-xs text-slate-500">
              Stored in `data/db.json` for demo purposes.
            </p>
          </form>
        </section>

        <section className="rounded-xl border bg-white p-4">
          <div className="text-sm font-semibold">Saved</div>
          {addresses.length === 0 ? (
            <div className="mt-3 text-sm text-slate-600">No addresses yet.</div>
          ) : (
            <div className="mt-3 grid gap-3">
              {addresses.map((a) => (
                <div key={a.id} className="rounded-lg border p-3 text-sm">
                  <div className="font-semibold">{a.label}</div>
                  <div className="text-slate-700">{a.fullName}</div>
                  <div className="text-slate-700">{a.phone}</div>
                  <div className="text-slate-700">
                    {a.line1}
                    {a.line2 ? `, ${a.line2}` : ""}
                  </div>
                  <div className="text-slate-700">
                    {a.city}, {a.state} {a.postalCode}
                  </div>
                  <div className="text-slate-700">{a.country}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
