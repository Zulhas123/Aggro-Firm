import { bootstrap } from "@/lib/bootstrap";
import { readDb } from "@/lib/db";
import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { markInvoicePaidAction } from "@/app/dashboard/billing/actions";

export default async function BillingPage() {
  await bootstrap();
  const session = await getSession();
  if (!session) {
    return (
      <main className="mx-auto max-w-3xl">
        <div className="rounded-xl border bg-white p-4 text-sm text-slate-700">
          Login to view billing history.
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

  const orders =
    session.role === "admin"
      ? db.orders
      : db.orders.filter((o) => o.customerId === session.sub);

  const invoices = db.invoices
    .filter((i) => orders.some((o) => o.id === i.orderId))
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4">
      <h1 className="text-xl font-semibold">Billing</h1>

      {invoices.length === 0 ? (
        <div className="rounded-xl border bg-white p-4 text-sm text-slate-600">No invoices yet.</div>
      ) : (
        <div className="grid gap-3">
          {invoices.map((i) => (
            <div key={i.id} className="rounded-xl border bg-white p-4">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-sm font-semibold">
                    Invoice <span className="font-mono">{i.id}</span>
                  </div>
                  <div className="text-xs text-slate-500">
                    Order: <span className="font-mono">{i.orderId}</span> · {new Date(i.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="text-sm">
                  Status:{" "}
                  <span className={`font-semibold ${i.paid ? "text-emerald-700" : "text-slate-900"}`}>
                    {i.paid ? "Paid" : "Unpaid"}
                  </span>
                </div>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border p-3 text-sm">
                  <div className="text-xs font-medium text-slate-500">Subtotal</div>
                  <div className="font-semibold">${i.subtotal.toFixed(2)}</div>
                </div>
                <div className="rounded-lg border p-3 text-sm">
                  <div className="text-xs font-medium text-slate-500">Tax</div>
                  <div className="font-semibold">${i.tax.toFixed(2)}</div>
                </div>
                <div className="rounded-lg border p-3 text-sm">
                  <div className="text-xs font-medium text-slate-500">Total</div>
                  <div className="font-semibold">${i.total.toFixed(2)}</div>
                </div>
              </div>

              {session.role === "admin" && !i.paid ? (
                <form action={markInvoicePaidAction} className="mt-3">
                  <input type="hidden" name="invoiceId" value={i.id} />
                  <button className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white" type="submit">
                    Mark as paid
                  </button>
                </form>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
