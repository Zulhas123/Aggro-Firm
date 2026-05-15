import { bootstrap } from "@/lib/bootstrap";
import { readDb } from "@/lib/db";
import { getSession } from "@/lib/auth/session";

export default async function UsersPage() {
  await bootstrap();
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return (
      <main className="mx-auto max-w-3xl">
        <div className="rounded-xl border bg-white p-4 text-sm text-slate-700">Admin only.</div>
      </main>
    );
  }
  const db = await readDb();

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4">
      <h1 className="text-xl font-semibold">Users</h1>
      <div className="rounded-xl border bg-white p-4 text-sm text-slate-600">
        Admin view of registered users.
      </div>

      <div className="rounded-xl border bg-white">
        <div className="grid grid-cols-4 gap-2 border-b bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600">
          <div>Name</div>
          <div>Email</div>
          <div>Role</div>
          <div>Created</div>
        </div>
        {db.users
          .slice()
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .map((u) => (
            <div key={u.id} className="grid grid-cols-1 gap-1 border-b px-4 py-3 text-sm sm:grid-cols-4 sm:gap-2">
              <div className="font-medium">{u.name}</div>
              <div className="text-slate-700">{u.email}</div>
              <div className="capitalize">{u.role}</div>
              <div className="text-slate-600">{new Date(u.createdAt).toLocaleDateString()}</div>
            </div>
          ))}
      </div>
    </main>
  );
}
