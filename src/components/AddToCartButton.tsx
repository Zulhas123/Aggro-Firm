"use client";

import { useState } from "react";
import { addToCart } from "@/lib/cart";

export function AddToCartButton({ animalId, disabled }: { animalId: string; disabled?: boolean }) {
  const [added, setAdded] = useState(false);

  return (
    <button
      disabled={disabled}
      onClick={() => {
        addToCart(animalId, 1);
        setAdded(true);
        setTimeout(() => setAdded(false), 1200);
      }}
      className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
      type="button"
    >
      {added ? "Added" : "Add to cart"}
    </button>
  );
}

