import Link from "next/link";
import type { Role } from "@/lib/types";

function Item({ href, label }: { href: string; label: string }) {
  return (
    <Link className="rounded-lg px-3 py-2 text-sm text-slate-100 hover:bg-white/10" href={href}>
      {label}
    </Link>
  );
}

export function SideBar({ role }: { role: Role | "guest" }) {
  return (
    <aside className="flex h-full flex-col gap-2 border-r border-slate-800 bg-slate-900 p-3 text-white">
      <Link href="/" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-white/10">
        Aggro Firm
      </Link>

      <div className="mt-2 flex flex-col gap-1">
        <Item href="/dashboard" label="Dashboard" />
        <Item href="/dashboard/cart" label="Cart" />
        <Item href="/animals" label="All Animals" />
        <Item href="/dashboard/animals" label="Animals (Read-only)" />
        <Item href="/dashboard/addresses" label="My Addresses" />
        <Item href="/dashboard/orders" label="Orders" />
        <Item href="/dashboard/billing" label="Billing" />
        <Item href="/dashboard/inquiries" label="Price Inquiries" />
        <Item href="/dashboard/deliveries" label="Deliveries (Admin)" />
        <Item href="/dashboard/users" label="Users (Admin)" />
      </div>

      <div className="mt-auto border-t border-white/10 pt-3 text-xs text-slate-300">
        {role === "guest" ? "Guest view · Read-only menus" : "Demo app · File-based dummy DB"}
      </div>
    </aside>
  );
}

