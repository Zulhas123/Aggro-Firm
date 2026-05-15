import Image from "next/image";
import Link from "next/link";
import { bootstrap } from "@/lib/bootstrap";
import { readDb } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { toYouTubeEmbedUrl } from "@/lib/youtube";
import { createInquiryFormAction } from "@/app/animals/[id]/actions";
import { AddToCartButton } from "@/components/AddToCartButton";

export default async function AnimalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await bootstrap();
  const { id } = await params;
  const db = await readDb();
  const animal = db.animals.find((a) => a.id === id && a.isActive);
  const session = await getSession();

  if (!animal) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-xl border bg-white p-5">
          <div className="font-semibold">Animal not found.</div>
          <Link className="mt-3 inline-block underline" href="/animals">
            Back to animals
          </Link>
        </div>
      </main>
    );
  }

  const embed = animal.videoUrl ? toYouTubeEmbedUrl(animal.videoUrl) : null;
  const canAddToCart = typeof animal.listedPrice === "number";

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
      <header className="flex items-center justify-between">
        <Link className="text-sm font-semibold underline" href="/animals">
          ← Back
        </Link>
        <div className="flex gap-2">
          <Link className="rounded-lg border bg-white px-3 py-2 text-sm hover:bg-slate-50" href="/">
            Home
          </Link>
          <Link className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white" href="/dashboard">
            Dashboard
          </Link>
        </div>
      </header>

      <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="overflow-hidden rounded-xl border bg-white">
          <div className="relative h-72 w-full">
            <Image alt={animal.title} src={animal.imageUrl} fill className="object-cover" />
          </div>
          <div className="flex flex-col gap-2 p-5">
            <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{animal.type}</div>
            <h1 className="text-2xl font-semibold">{animal.title}</h1>
            <p className="text-sm text-slate-700">{animal.description}</p>

            <div className="mt-2 text-sm">
              {typeof animal.listedPrice === "number" ? (
                <div>
                  Price: <span className="font-semibold">${animal.listedPrice.toFixed(2)}</span>
                </div>
              ) : (
                <div className="font-semibold text-slate-700">Price: Ask owner</div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {embed ? (
            <div className="overflow-hidden rounded-xl border bg-white">
              <div className="border-b px-4 py-3 text-sm font-semibold">Video</div>
              <div className="aspect-video">
                <iframe className="h-full w-full" src={embed} title="Animal video" allowFullScreen />
              </div>
            </div>
          ) : null}

          <div className="rounded-xl border bg-white p-4">
            <div className="text-sm font-semibold">Ask price</div>
            <p className="mt-1 text-xs text-slate-600">
              Guest/customer can ask price; owner/admin can answer in dashboard.
            </p>
            <form action={createInquiryFormAction} className="mt-3 flex flex-col gap-2">
              <input type="hidden" name="animalId" value={animal.id} />
              {!session ? (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    className="rounded-lg border px-3 py-2 text-sm"
                    name="guestName"
                    placeholder="Your name (optional)"
                  />
                  <input
                    className="rounded-lg border px-3 py-2 text-sm"
                    name="guestEmail"
                    type="email"
                    placeholder="Email (optional)"
                  />
                </div>
              ) : null}
              <textarea
                className="min-h-24 rounded-lg border px-3 py-2 text-sm"
                name="message"
                placeholder="Write your message..."
                required
              />
              <button className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white" type="submit">
                Send inquiry
              </button>
            </form>
          </div>

          <div className="rounded-xl border bg-white p-4">
            <div className="text-sm font-semibold">Cart</div>
            <p className="mt-1 text-xs text-slate-600">Add to cart like e-commerce, then checkout from dashboard.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <AddToCartButton animalId={animal.id} disabled={!canAddToCart} />
              <Link className="rounded-lg border bg-white px-3 py-2 text-sm hover:bg-slate-50" href="/dashboard/cart">
                Go to cart
              </Link>
            </div>
            {!canAddToCart ? <div className="mt-2 text-xs text-slate-500">Cart is enabled when price is listed.</div> : null}
          </div>
        </div>
      </section>
    </main>
  );
}

