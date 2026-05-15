import Link from "next/link";
import { bootstrap } from "@/lib/bootstrap";
import { readDb } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { addAnimalAction, toggleAnimalActiveAction } from "@/app/dashboard/animals/actions";
import { AddToCartButton } from "@/components/AddToCartButton";

export default async function DashboardAnimalsPage() {
  await bootstrap();
  const session = await getSession();
  const db = await readDb();

  const animals =
    session?.role === "admin"
      ? db.animals
      : session?.role === "owner"
        ? db.animals.filter((a) => a.ownerId === session.sub)
        : db.animals.filter((a) => a.isActive);

  const canManage = session?.role === "admin" || session?.role === "owner";

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Animals</h1>
          <p className="text-sm text-slate-600">
            {!session || session.role === "customer"
              ? "Browse animals and add to cart. (Read-only)"
              : "Add and manage your animals for sale."}
          </p>
        </div>
        <Link className="rounded-lg border bg-white px-3 py-2 text-sm hover:bg-slate-50" href="/animals">
          Public list
        </Link>
      </div>

      {canManage ? (
        <section className="rounded-xl border bg-white p-4">
          <div className="text-sm font-semibold">List a new animal</div>
          <form action={addAnimalAction} className="mt-3 grid gap-3 text-sm lg:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-500">Type</span>
              <select className="rounded-lg border px-3 py-2" name="type" defaultValue="cow">
                <option value="goru">Cow (Goru)</option>
                <option value="goat">Goat</option>
                <option value="chagol">Chagol</option>
                <option value="dumba">Dumba</option>
                <option value="uot">Uot</option>
                <option value="bara">Bara</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-500">Listed price (optional)</span>
              <input className="rounded-lg border px-3 py-2" name="listedPrice" type="number" min={1} />
            </label>
            <label className="flex flex-col gap-1 lg:col-span-2">
              <span className="text-xs font-medium text-slate-500">Title</span>
              <input className="rounded-lg border px-3 py-2" name="title" required />
            </label>
            <label className="flex flex-col gap-1 lg:col-span-2">
              <span className="text-xs font-medium text-slate-500">Description</span>
              <textarea className="min-h-24 rounded-lg border px-3 py-2" name="description" required />
            </label>
            <label className="flex flex-col gap-1 lg:col-span-2">
              <span className="text-xs font-medium text-slate-500">Image URL</span>
              <input className="rounded-lg border px-3 py-2" name="imageUrl" type="url" required />
            </label>
            <label className="flex flex-col gap-1 lg:col-span-2">
              <span className="text-xs font-medium text-slate-500">Video URL (YouTube, optional)</span>
              <input className="rounded-lg border px-3 py-2" name="videoUrl" type="url" />
            </label>
            <div className="lg:col-span-2">
              <button className="rounded-lg bg-slate-900 px-3 py-2 font-semibold text-white" type="submit">
                Add animal
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <section className="rounded-xl border bg-white p-4">
        <div className="text-sm font-semibold">Listings</div>
        {animals.length === 0 ? (
          <div className="mt-3 text-sm text-slate-600">No animals yet.</div>
        ) : (
          <div className="mt-3 grid gap-3">
            {animals
              .slice()
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
              .map((a) => (
                <div key={a.id} className="rounded-lg border p-3">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="text-sm font-semibold">
                        {a.title}{" "}
                        <span className="ml-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                          {a.type}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        <span className="font-mono">{a.id}</span> ·{" "}
                        {a.isActive ? "Active" : "Inactive"} ·{" "}
                        {typeof a.listedPrice === "number" ? `$${a.listedPrice.toFixed(2)}` : "Ask price"}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link className="rounded-md border px-3 py-1.5 text-sm hover:bg-slate-50" href={`/animals/${a.id}`}>
                        View
                      </Link>
                      {canManage ? (
                        <form action={toggleAnimalActiveAction}>
                          <input type="hidden" name="animalId" value={a.id} />
                          <button className="rounded-md border px-3 py-1.5 text-sm hover:bg-slate-50" type="submit">
                            {a.isActive ? "Deactivate" : "Activate"}
                          </button>
                        </form>
                      ) : (
                        <AddToCartButton animalId={a.id} disabled={typeof a.listedPrice !== "number"} />
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </section>
    </main>
  );
}
