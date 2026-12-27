"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { apiFetch } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

const Chart = ({ title, data }: { title: string; data: { name: string; value: number }[] }) => (
  <div className="rounded-xl border p-4">
    <h2 className="mb-2 font-semibold">{title}</h2>
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data}>
        <XAxis dataKey="name" fontSize={11} />
        <YAxis fontSize={12} />
        <Tooltip />
        <Bar dataKey="value" fill="#16a34a" />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

export default function OperatorOverview() {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/operator-requests?limit=100")
      .then((r) => setList(r.data))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton className="h-64 w-full" />;

  const items = list.flatMap((r) => r.items);
  const round = (n: number) => Math.round(n * 100) / 100;
  const sum = (key: string) => round(items.reduce((a: number, i: any) => a + (i[key] || 0), 0));
  const count = (...s: string[]) => list.filter((r) => s.includes(r.status)).length;

  const group = (rows: { name: string; value: number }[]) => {
    const map: Record<string, number> = {};
    rows.forEach((x) => (map[x.name] = round((map[x.name] || 0) + x.value)));
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  };

  const cards = [
    ["Total Assigned", list.length],
    ["New Assigned", count("APPROVED")],
    ["Scheduled Pickups", count("SCHEDULED")],
    ["Collected", count("COLLECTED", "AWAITING_PAYMENT", "PAID")],
    ["Completed", count("COMPLETED")],
    ["Total Waste Collected", `${sum("actualWeight")} kg`],
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Operator Overview</h1>
      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded-xl border bg-green-50 p-4">
            <p className="text-sm text-gray-600">{label}</p>
            <p className="text-2xl font-bold text-green-800">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Chart title="Collection Statistics"
          data={group(list.map((r) => ({ name: r.status, value: 1 })))} />
        <Chart title="Waste Category Distribution (items)"
          data={group(items.map((i: any) => ({ name: i.categoryName, value: 1 })))} />
        <Chart title="Collected Weight by Category (kg)"
          data={group(items.map((i: any) => ({ name: i.categoryName, value: i.actualWeight || 0 })))} />
        <Chart title="Recycled vs Non-recycled (kg)"
          data={[
            { name: "Recycled", value: sum("recyclableWeight") },
            { name: "Non-recycled", value: sum("nonRecyclableWeight") },
          ]} />
      </div>
    </div>
  );
}