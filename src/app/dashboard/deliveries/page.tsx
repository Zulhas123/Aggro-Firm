import { bootstrap } from "@/lib/bootstrap";
import { readDb } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { upsertDeliveryAction } from "@/app/dashboard/deliveries/actions";

export default async function DeliveriesPage() {
  await bootstrap();
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return (
      <main className="mx-auto max-w-3xl">
        <div className="rounded-xl border bg-white p-4 text-sm text-slate-700">Admin only.</div>
      </main>
    );
  }

  const db = await readDb();
  const animalsById = new Map(db.animals.map((a) => [a.id, a] as const));
  const deliveriesByOrder = new Map(db.deliveries.map((d) => [d.orderId, d] as const));

  const orders = db.orders.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4">
      <h1 className="text-xl font-semibold">Deliveries</h1>
      <div className="rounded-xl border bg-white p-4 text-sm text-slate-600">
        Create or update delivery info per order.
      </div>

      <div className="grid gap-3">
        {orders.map((o) => {
          const animal = animalsById.get(o.animalId);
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
                  Order status: <span className="font-semibold capitalize">{o.status}</span>
                </div>
              </div>

              <form action={upsertDeliveryAction} className="mt-3 grid gap-3 text-sm lg:grid-cols-4">
                <input type="hidden" name="orderId" value={o.id} />
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-500">Delivery status</span>
                  <select className="rounded-lg border px-3 py-2" name="status" defaultValue={delivery?.status ?? "queued"}>
                    <option value="queued">Queued</option>
                    <option value="out_for_delivery">Out for delivery</option>
                    <option value="delivered">Delivered</option>
                    <option value="failed">Failed</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1 lg:col-span-2">
                  <span className="text-xs font-medium text-slate-500">Tracking code (optional)</span>
                  <input className="rounded-lg border px-3 py-2" name="trackingCode" defaultValue={delivery?.trackingCode ?? ""} />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-500">ETA (optional)</span>
                  <input className="rounded-lg border px-3 py-2" name="eta" placeholder="e.g., 2026-05-20" defaultValue={delivery?.eta ?? ""} />
                </label>
                <div className="lg:col-span-4">
                  <button className="rounded-lg bg-slate-900 px-3 py-2 font-semibold text-white" type="submit">
                    Save delivery
                  </button>
                </div>
              </form>
            </div>
          );
        })}
      </div>
    </main>
  );
}
