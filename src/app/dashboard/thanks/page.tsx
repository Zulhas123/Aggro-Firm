import Link from "next/link";

export default async function ThanksPage({ searchParams }: { searchParams: Promise<{ orders?: string }> }) {
  const { orders } = await searchParams;
  const orderIds = (orders ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4">
      <h1 className="text-xl font-semibold">Order placed</h1>
      <div className="rounded-xl border bg-white p-4 text-sm text-slate-700">
        <div className="font-semibold">Thank you!</div>
        <div className="mt-2">Order IDs:</div>
        <ul className="mt-2 list-disc pl-5">
          {orderIds.length === 0 ? <li>Unknown</li> : orderIds.map((id) => <li key={id}>{id}</li>)}
        </ul>
        <div className="mt-3 text-xs text-slate-500">
          If you were a guest, these IDs are your receipt. Login/register to see order history.
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white" href="/animals">
          Continue shopping
        </Link>
        <Link className="rounded-lg border bg-white px-3 py-2 text-sm hover:bg-slate-50" href="/dashboard">
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}

