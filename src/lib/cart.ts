export type CartItem = {
  animalId: string;
  qty: number;
};

const key = "aggro_cart_v1";

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((i) => ({
        animalId: String((i as any).animalId ?? ""),
        qty: Number((i as any).qty ?? 0)
      }))
      .filter((i) => i.animalId.length > 0 && Number.isFinite(i.qty) && i.qty > 0);
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(items));
  window.dispatchEvent(new Event("aggro_cart_changed"));
}

export function addToCart(animalId: string, qty = 1) {
  const items = readCart();
  const existing = items.find((i) => i.animalId === animalId);
  if (existing) existing.qty += qty;
  else items.push({ animalId, qty });
  writeCart(items);
}

export function removeFromCart(animalId: string) {
  const items = readCart().filter((i) => i.animalId !== animalId);
  writeCart(items);
}

export function updateQty(animalId: string, qty: number) {
  const items = readCart();
  const item = items.find((i) => i.animalId === animalId);
  if (!item) return;
  item.qty = Math.max(1, Math.min(10, Math.floor(qty)));
  writeCart(items);
}

export function clearCart() {
  writeCart([]);
}

