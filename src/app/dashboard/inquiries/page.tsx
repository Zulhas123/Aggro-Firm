import { bootstrap } from "@/lib/bootstrap";
import { readDb } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { answerInquiryAction } from "@/app/dashboard/inquiries/actions";

export default async function InquiriesPage() {
  await bootstrap();
  const session = await getSession();
  if (!session || (session.role !== "owner" && session.role !== "admin")) {
    return (
      <main className="mx-auto max-w-3xl">
        <div className="rounded-xl border bg-white p-4 text-sm text-slate-700">Forbidden.</div>
      </main>
    );
  }

  const db = await readDb();
  const animalsById = new Map(db.animals.map((a) => [a.id, a] as const));
  const customersById = new Map(db.users.map((u) => [u.id, u] as const));

  const inquiries = db.priceInquiries
    .filter((i) => {
      const animal = animalsById.get(i.animalId);
      if (!animal) return false;
      return session.role === "admin" ? true : animal.ownerId === session.sub;
    })
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4">
      <h1 className="text-xl font-semibold">Price Inquiries</h1>

      {inquiries.length === 0 ? (
        <div className="rounded-xl border bg-white p-4 text-sm text-slate-600">No inquiries yet.</div>
      ) : (
        <div className="grid gap-3">
          {inquiries.map((i) => {
            const animal = animalsById.get(i.animalId);
            const customer = i.customerId ? customersById.get(i.customerId) : null;
            return (
              <div key={i.id} className="rounded-xl border bg-white p-4">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-sm font-semibold">{animal?.title ?? "Animal"}</div>
                    <div className="text-xs text-slate-500">
                      Inquiry: <span className="font-mono">{i.id}</span> · {new Date(i.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-sm">
                    Status: <span className="font-semibold capitalize">{i.status}</span>
                  </div>
                </div>

                <div className="mt-3 rounded-lg border p-3 text-sm">
                  <div className="text-xs font-medium text-slate-500">Customer</div>
                  <div className="mt-1">
                    {customer
                      ? `${customer.name} · ${customer.email}`
                      : `${i.guestName ?? "Guest"}${i.guestEmail ? ` · ${i.guestEmail}` : ""}`}
                  </div>
                  <div className="mt-2 text-xs font-medium text-slate-500">Message</div>
                  <div className="mt-1 whitespace-pre-wrap">{i.message}</div>
                </div>

                {i.status === "answered" && typeof i.offeredPrice === "number" ? (
                  <div className="mt-3 text-sm">
                    Offered price: <span className="font-semibold">${i.offeredPrice.toFixed(2)}</span>
                  </div>
                ) : (
                  <form action={answerInquiryAction} className="mt-3 flex flex-wrap items-end gap-2 text-sm">
                    <input type="hidden" name="inquiryId" value={i.id} />
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-slate-500">Answer with price</span>
                      <input className="rounded-lg border px-3 py-2" name="offeredPrice" type="number" min={1} required />
                    </label>
                    <button className="rounded-lg bg-slate-900 px-3 py-2 font-semibold text-white" type="submit">
                      Send price
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
