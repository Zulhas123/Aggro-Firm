import Image from "next/image";
import Link from "next/link";
import { bootstrap } from "@/lib/bootstrap";
import { readDb } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import type { AnimalType } from "@/lib/types";
import { AddToCartButton } from "@/components/AddToCartButton";

const PAGE_SIZE = 10;

const sections: Array<{ type: AnimalType; title: string }> = [
  { type: "goru", title: "Cow (Goru)" },
  { type: "goat", title: "Goat" },
  { type: "chagol", title: "Chagol" },
  { type: "dumba", title: "Dumba" },
  { type: "uot", title: "Uot" },
  { type: "bara", title: "Bara" },
  { type: "other", title: "Other" }
];

function pageParamKey(type: AnimalType) {
  return `${type}Page`;
}

function safePage(v: string | undefined) {
  const n = Number(v ?? "1");
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.floor(n);
}

function updateSearchParams(
  current: URLSearchParams,
  key: string,
  value: number
) {
  const next = new URLSearchParams(current.toString());
  next.set(key, String(value));
  return `?${next.toString()}`;
}

export default async function DashboardHome({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await bootstrap();
  const session = await getSession();
  const sp = await searchParams;

  const db = await readDb();
  const animals = db.animals.filter((a) => a.isActive);

  const currentParams = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (typeof v === "string") currentParams.set(k, v);
  }

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6">
      <header className="rounded-2xl bg-slate-900 px-5 py-6 text-white">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs font-semibold tracking-wide text-slate-200">
              Aggro Firm Dashboard
            </div>
            <h1 className="mt-1 text-2xl font-semibold">Domestic Animals Marketplace</h1>
            <p className="mt-1 text-sm text-slate-200">
              {session
                ? `Logged in as ${session.name} (${session.role}).`
                : "Guest view: browse animals, add to cart, and order without login."}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 sm:mt-0">
            <Link
              className="rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold text-white hover:bg-white/15"
              href="/dashboard/cart"
            >
              Open cart
            </Link>
            <Link
              className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
              href="/animals"
            >
              View all
            </Link>
          </div>
        </div>
      </header>

      {sections.map((s) => {
        const list = animals.filter((a) => a.type === s.type);
        if (list.length === 0) return null;

        const key = pageParamKey(s.type);
        const page = safePage(typeof sp[key] === "string" ? sp[key] : undefined);
        const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
        const clamped = Math.min(page, totalPages);
        const start = (clamped - 1) * PAGE_SIZE;
        const slice = list.slice(start, start + PAGE_SIZE);

        return (
          <section key={s.type} className="rounded-2xl border bg-white p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold">{s.title}</h2>
                <p className="text-sm text-slate-600">
                  Showing {start + 1}-{Math.min(start + PAGE_SIZE, list.length)} of {list.length}
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Link
                  className={`rounded-lg border px-3 py-2 hover:bg-slate-50 ${clamped <= 1 ? "pointer-events-none opacity-50" : ""}`}
                  href={updateSearchParams(currentParams, key, Math.max(1, clamped - 1))}
                >
                  Prev
                </Link>
                <div className="text-slate-600">
                  Page <span className="font-semibold">{clamped}</span> / {totalPages}
                </div>
                <Link
                  className={`rounded-lg border px-3 py-2 hover:bg-slate-50 ${clamped >= totalPages ? "pointer-events-none opacity-50" : ""}`}
                  href={updateSearchParams(currentParams, key, Math.min(totalPages, clamped + 1))}
                >
                  Next
                </Link>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {slice.map((a) => (
                <div key={a.id} className="overflow-hidden rounded-xl border">
                  <Link href={`/animals/${a.id}`}>
                    <div className="relative h-28 w-full">
                      <Image alt={a.title} src={a.imageUrl} fill className="object-cover" />
                    </div>
                  </Link>
                  <div className="p-3">
                    <Link className="line-clamp-2 text-sm font-semibold hover:underline" href={`/animals/${a.id}`}>
                      {a.title}
                    </Link>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="text-sm">
                        {typeof a.listedPrice === "number" ? (
                          <span className="font-semibold">${a.listedPrice.toFixed(2)}</span>
                        ) : (
                          <span className="font-semibold text-slate-700">Ask</span>
                        )}
                      </div>
                      <AddToCartButton animalId={a.id} disabled={typeof a.listedPrice !== "number"} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}

