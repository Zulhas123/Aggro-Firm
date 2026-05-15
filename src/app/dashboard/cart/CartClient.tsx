"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { clearCart, readCart, removeFromCart, updateQty, type CartItem } from "@/lib/cart";

type AnimalLite = {
  id: string;
  title: string;
  type: "goru" | "goat" | "chagol" | "dumba" | "uot" | "bara" | "other";
  imageUrl: string;
  listedPrice?: number;
};

export function CartClient({
  animals,
  isLoggedIn
}: {
  animals: AnimalLite[];
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = () => setItems(readCart());
    load();
    window.addEventListener("aggro_cart_changed", load);
    return () => window.removeEventListener("aggro_cart_changed", load);
  }, []);

  const animalsById = useMemo(() => new Map(animals.map((a) => [a.id, a] as const)), [animals]);

  const lines = items
    .map((i) => {
      const a = animalsById.get(i.animalId);
      if (!a) return null;
      const unit = typeof a.listedPrice === "number" ? a.listedPrice : null;
      return { ...i, animal: a, unit, lineTotal: unit ? unit * i.qty : null };
    })
    .filter(Boolean) as Array<{ animalId: string; qty: number; animal: AnimalLite; unit: number | null; lineTotal: number | null }>;

  const subtotal = lines.reduce((sum, l) => sum + (l.lineTotal ?? 0), 0);

  async function checkout() {
    setBusy(true);
    setError(null);

    const payload: any = {
      items: lines
        .filter((l) => typeof l.unit === "number")
        .map((l) => ({ animalId: l.animalId, qty: l.qty })),
      address: {
        fullName: (document.getElementById("fullName") as HTMLInputElement)?.value ?? "",
        phone: (document.getElementById("phone") as HTMLInputElement)?.value ?? "",
        line1: (document.getElementById("line1") as HTMLInputElement)?.value ?? "",
        line2: (document.getElementById("line2") as HTMLInputElement)?.value ?? "",
        city: (document.getElementById("city") as HTMLInputElement)?.value ?? "",
        state: (document.getElementById("state") as HTMLInputElement)?.value ?? "",
        postalCode: (document.getElementById("postalCode") as HTMLInputElement)?.value ?? "",
        country: (document.getElementById("country") as HTMLInputElement)?.value ?? ""
      }
    };

    if (!isLoggedIn) {
      payload.guest = {
        name: (document.getElementById("guestName") as HTMLInputElement)?.value ?? "",
        email: (document.getElementById("guestEmail") as HTMLInputElement)?.value ?? "",
        phone: (document.getElementById("guestPhone") as HTMLInputElement)?.value ?? ""
      };
    }

    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
    const json = await res.json().catch(() => null);

    if (!res.ok || !json?.ok) {
      setError(json?.message ?? "Checkout failed.");
      setBusy(false);
      return;
    }

    clearCart();
    router.push(`/dashboard/thanks?orders=${encodeURIComponent((json.orderIds as string[]).join(","))}`);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="rounded-xl border bg-white p-4">
        <div className="text-sm font-semibold">Cart items</div>
        {lines.length === 0 ? (
          <div className="mt-3 text-sm text-slate-600">Your cart is empty.</div>
        ) : (
          <div className="mt-3 grid gap-3">
            {lines.map((l) => (
              <div key={l.animalId} className="rounded-lg border p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">{l.animal.title}</div>
                    <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{l.animal.type}</div>
                    <div className="mt-1 text-sm">
                      {typeof l.unit === "number" ? (
                        <>
                          Unit: <span className="font-semibold">${l.unit.toFixed(2)}</span>
                        </>
                      ) : (
                        <span className="font-semibold text-slate-700">Ask for price</span>
                      )}
                    </div>
                  </div>
                  <button
                    className="rounded-md border px-3 py-1.5 text-sm hover:bg-slate-50"
                    onClick={() => {
                      removeFromCart(l.animalId);
                      setItems(readCart());
                    }}
                    type="button"
                  >
                    Remove
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <label className="flex flex-col gap-1 text-sm">
                    <span className="text-xs font-medium text-slate-500">Qty</span>
                    <input
                      className="w-28 rounded-lg border px-3 py-2"
                      type="number"
                      min={1}
                      max={10}
                      value={l.qty}
                      onChange={(e) => {
                        updateQty(l.animalId, Number(e.target.value));
                        setItems(readCart());
                      }}
                    />
                  </label>
                  <div className="text-sm text-slate-700">
                    Line total:{" "}
                    <span className="font-semibold">
                      {typeof l.lineTotal === "number" ? `$${l.lineTotal.toFixed(2)}` : "-"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border bg-white p-4">
        <div className="text-sm font-semibold">Checkout</div>
        <p className="mt-1 text-xs text-slate-600">Guest customers can checkout without login.</p>

        {error ? <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}

        {!isLoggedIn ? (
          <div className="mt-3 grid grid-cols-1 gap-3 text-sm">
            <div className="text-xs font-semibold text-slate-500">Guest details</div>
            <input id="guestName" className="rounded-lg border px-3 py-2" placeholder="Name" />
            <input id="guestEmail" className="rounded-lg border px-3 py-2" placeholder="Email" type="email" />
            <input id="guestPhone" className="rounded-lg border px-3 py-2" placeholder="Phone" />
          </div>
        ) : null}

        <div className="mt-3 grid grid-cols-1 gap-3 text-sm">
          <div className="text-xs font-semibold text-slate-500">Shipping address</div>
          <input id="fullName" className="rounded-lg border px-3 py-2" placeholder="Full name" />
          <input id="phone" className="rounded-lg border px-3 py-2" placeholder="Phone" />
          <input id="line1" className="rounded-lg border px-3 py-2" placeholder="Address line 1" />
          <input id="line2" className="rounded-lg border px-3 py-2" placeholder="Address line 2 (optional)" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input id="city" className="rounded-lg border px-3 py-2" placeholder="City" />
            <input id="state" className="rounded-lg border px-3 py-2" placeholder="State" />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input id="postalCode" className="rounded-lg border px-3 py-2" placeholder="Postal code" />
            <input id="country" className="rounded-lg border px-3 py-2" placeholder="Country" defaultValue="USA" />
          </div>
        </div>

        <div className="mt-4 rounded-lg border bg-slate-50 p-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-600">Subtotal</span>
            <span className="font-semibold">${subtotal.toFixed(2)}</span>
          </div>
        </div>

        <button
          disabled={busy || lines.length === 0}
          onClick={checkout}
          className="mt-3 w-full rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
          type="button"
        >
          {busy ? "Placing order..." : "Place order"}
        </button>
      </section>
    </div>
  );
}
