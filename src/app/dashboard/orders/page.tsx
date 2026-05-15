import Link from "next/link";
import { bootstrap } from "@/lib/bootstrap";
import { readDb } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { updateOrderStatusAction } from "@/app/dashboard/orders/actions";

export default async function OrdersPage() {
  await bootstrap();
  const session = await getSession();
  if (!session) {
    return (
      <main className="mx-auto max-w-3xl">
        <div className="rounded-xl border bg-white p-4 text-sm text-slate-700">
          Guest checkout does not show order history. Login to view your orders.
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

  const animalsById = new Map(db.animals.map((a) => [a.id, a] as const));
  const invoicesByOrder = new Map(db.invoices.map((i) => [i.orderId, i] as const));
  const deliveriesByOrder = new Map(db.deliveries.map((d) => [d.orderId, d] as const));

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4">
      <h1 className="text-xl font-semibold">Orders</h1>

      {orders.length === 0 ? (
        <div className="rounded-xl border bg-white p-4 text-sm text-slate-600">
          No orders yet.{" "}
          <Link className="font-semibold underline" href="/animals">
            Browse animals
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {orders
            .slice()
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .map((o) => {
              const animal = animalsById.get(o.animalId);
              const invoice = invoicesByOrder.get(o.id);
              const delivery = deliveriesByOrder.get(o.id);
              return (
                <div key={o.id} className="rounded-xl border bg-white p-4">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="text-sm font-semibold">{animal?.title ?? "Animal"}</div>
                      <div className="text-xs text-slate-500">
                        Order: <span className="font-mono">{o.id}</span> · {new Date(o.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <div className="text-sm">
                      Status: <span className="font-semibold capitalize">{o.status}</span>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border p-3 text-sm">
                      <div className="text-xs font-medium text-slate-500">Quantity</div>
                      <div className="font-semibold">{o.quantity}</div>
                    </div>
                    <div className="rounded-lg border p-3 text-sm">
                      <div className="text-xs font-medium text-slate-500">Total</div>
                      <div className="font-semibold">${(o.quantity * o.unitPrice).toFixed(2)}</div>
                    </div>
                    <div className="rounded-lg border p-3 text-sm">
                      <div className="text-xs font-medium text-slate-500">Billing</div>
                      <div className="font-semibold">{invoice?.paid ? "Paid" : "Unpaid"}</div>
                    </div>
                  </div>

                  {delivery ? (
                    <div className="mt-3 rounded-lg border p-3 text-sm">
                      <div className="text-xs font-medium text-slate-500">Delivery</div>
                      <div className="mt-1">
                        <span className="font-semibold capitalize">{delivery.status.replaceAll("_", " ")}</span>
                        {delivery.trackingCode ? (
                          <>
                            {" "}
                            · Tracking: <span className="font-mono">{delivery.trackingCode}</span>
                          </>
                        ) : null}
                      </div>
                    </div>
                  ) : null}

                  {session.role === "admin" ? (
                    <form action={updateOrderStatusAction} className="mt-3 flex flex-wrap items-end gap-2 text-sm">
                      <input type="hidden" name="orderId" value={o.id} />
                      <label className="flex flex-col gap-1">
                        <span className="text-xs font-medium text-slate-500">Update status</span>
                        <select className="rounded-lg border px-3 py-2" name="status" defaultValue={o.status}>
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </label>
                      <button className="rounded-lg bg-slate-900 px-3 py-2 font-semibold text-white" type="submit">
                        Save
                      </button>
                    </form>
                  ) : null}
                </div>
              );
            })}
        </div>
      )}
    </main>
  );
}
