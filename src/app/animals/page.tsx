import Image from "next/image";
import Link from "next/link";
import { bootstrap } from "@/lib/bootstrap";
import { readDb } from "@/lib/db";
import { AddToCartButton } from "@/components/AddToCartButton";

export default async function AnimalsPage() {
  await bootstrap();
  const db = await readDb();
  const animals = db.animals.filter((a) => a.isActive);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Animals</h1>
          <p className="text-sm text-slate-600">Cows and goats with pictures and videos.</p>
        </div>
        <div className="flex gap-2">
          <Link className="rounded-lg border bg-white px-3 py-2 text-sm hover:bg-slate-50" href="/">
            Home
          </Link>
          <Link className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white" href="/dashboard">
            Dashboard
          </Link>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {animals.map((a) => (
          <div key={a.id} className="overflow-hidden rounded-xl border bg-white hover:border-slate-300">
            <Link href={`/animals/${a.id}`}>
              <div className="relative h-44 w-full">
                <Image alt={a.title} src={a.imageUrl} fill className="object-cover" />
              </div>
            </Link>
            <div className="flex flex-col gap-1 p-4">
              <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{a.type}</div>
              <Link className="font-semibold hover:underline" href={`/animals/${a.id}`}>
                {a.title}
              </Link>
              <div className="line-clamp-2 text-sm text-slate-600">{a.description}</div>
              <div className="mt-2 flex items-center justify-between gap-3">
                <div className="text-sm">
                  {typeof a.listedPrice === "number" ? (
                    <span className="font-semibold">${a.listedPrice.toFixed(2)}</span>
                  ) : (
                    <span className="font-semibold text-slate-700">Ask for price</span>
                  )}
                </div>
                <AddToCartButton animalId={a.id} disabled={typeof a.listedPrice !== "number"} />
              </div>
              {typeof a.listedPrice !== "number" ? (
                <div className="text-xs text-slate-500">Add to cart is enabled when price is listed.</div>
              ) : null}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
