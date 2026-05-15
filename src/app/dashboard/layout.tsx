import { getSession } from "@/lib/auth/session";
import { SideBar } from "@/components/SideBar";
import { TopBar } from "@/components/TopBar";
import { FooterBar } from "@/components/FooterBar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const role = session?.role ?? "guest";

  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-[260px_1fr]">
      <div className="hidden md:block">
        <SideBar role={role} />
      </div>
      <div className="flex min-h-screen flex-col">
        <TopBar session={session} />
        <div className="flex-1 bg-white p-4">{children}</div>
        <FooterBar />
      </div>
    </div>
  );
}
