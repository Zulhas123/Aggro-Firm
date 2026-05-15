import { bootstrap } from "@/lib/bootstrap";
import { readDb } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { CartClient } from "@/app/dashboard/cart/CartClient";

export default async function CartPage() {
  await bootstrap();
  const session = await getSession();
  const db = await readDb();
  const animals = db.animals.filter((a) => a.isActive);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4">
      <h1 className="text-xl font-semibold">Cart</h1>
      <CartClient
        isLoggedIn={!!session}
        animals={animals.map((a) => ({
          id: a.id,
          title: a.title,
          type: a.type,
          imageUrl: a.imageUrl,
          listedPrice: a.listedPrice
        }))}
      />
    </main>
  );
}

