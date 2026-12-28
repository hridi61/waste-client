"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import NotificationBell from "@/components/NotificationBell";

type MenuItem = { label: string; href: string };

const menus: Record<string, MenuItem[]> = {
  admin: [
    { label: "Overview", href: "/admin/dashboard" },
    { label: "Categories", href: "/admin/categories" },
    { label: "Operators", href: "/admin/operators" },
    { label: "Areas", href: "/admin/areas" },
    { label: "Requests", href: "/admin/requests" }, { label: "Profile", href: "/admin/profile" },
  ],
  operator: [
    { label: "Overview", href: "/operator/dashboard" },
    { label: "My Requests", href: "/operator/requests" },
    { label: "Recycling", href: "/operator/recycling" },
    { label: "Profile", href: "/operator/profile" },
  ],
  customer: [
    { label: "Overview", href: "/dashboard" },
    { label: "Request Pickup", href: "/dashboard/request-pickup" },
    { label: "My Requests", href: "/dashboard/requests" },
    { label: "Payments", href: "/dashboard/payments" },
    { label: "Profile", href: "/dashboard/profile" },
  ],
};

export default function DashboardShell({
  role,
  userName,
  children,
}: {
  role: "admin" | "operator" | "customer";
  userName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    await signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen md:flex">
      <aside className="md:w-60 md:min-h-screen border-b md:border-r bg-green-50 p-4">
        <h2 className="text-xl font-bold text-green-700 mb-4">WasteHub</h2>
        <nav className="flex md:flex-col gap-1 overflow-x-auto">
          {menus[role].map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className={cn(
                "rounded-md px-3 py-2 text-sm whitespace-nowrap hover:bg-green-100",
                pathname === m.href && "bg-green-600 text-white hover:bg-green-600"
              )}
            >
              {m.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex-1">
        <header className="flex items-center justify-between border-b p-4">
          <span className="font-medium capitalize">{role} panel</span>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <span className="text-sm">{userName}</span>
            <Button size="sm" variant="outline" onClick={logout}>Logout</Button>
          </div>
        </header>
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}