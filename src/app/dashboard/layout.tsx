import { requireRole } from "@/lib/session";
import DashboardShell from "@/components/DashboardShell";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole(["customer"]);
  return (
    <DashboardShell role="customer" userName={session.user.name}>
      {children}
    </DashboardShell>
  );
}