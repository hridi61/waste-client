import { requireRole } from "@/lib/session";
import DashboardShell from "@/components/DashboardShell";

export default async function OperatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole(["operator"]);
  return (
    <DashboardShell role="operator" userName={session.user.name}>
      {children}
    </DashboardShell>
  );
}