"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ResponsiveContainer, BarChart, Bar, PieChart, Pie, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { apiFetch } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

const COLORS = ["#16a34a", "#0ea5e9", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6", "#ec4899", "#64748b", "#84cc16"];

const Box = ({ title, children }: { title: string; children: React.ReactElement }) => (
  <div className="rounded-xl border p-4">
    <h2 className="mb-2 font-semibold">{title}</h2>
    <ResponsiveContainer width="100%" height={260}>{children}</ResponsiveContainer>
  </div>
);

const bar = (data: any[], key: string, x = "_id") => (
  <BarChart data={data}>
    <XAxis dataKey={x} fontSize={12} />
    <YAxis fontSize={12} />
    <Tooltip />
    <Bar dataKey={key} fill="#16a34a" />
  </BarChart>
);

const pie = (data: { name: string; value: number }[]) => (
  <PieChart>
    <Pie data={data.map((d, i) => ({ ...d, fill: COLORS[i % COLORS.length] }))} dataKey="value" nameKey="name" outerRadius={80} />
    <Tooltip />
    <Legend />
  </PieChart>
);

export default function AdminDashboard() {
  const [d, setD] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/stats/admin")
      .then((r) => setD(r.data))
      .catch((e) => { setError(e.message); toast.error(e.message); });
  }, []);

  if (error) return <p>{error}</p>;
  if (!d) return <Skeleton className="h-64 w-full" />;

  const sum = (list: any[], key: string) => list.reduce((s, x) => s + (x[key] || 0), 0);
  const cards = [
    ["Customers", d.customers],
    ["Operators", d.operators],
    ["Total Requests", sum(d.status, "count")],
    ["Pending", sum(d.status.filter((s: any) => s._id === "REQUESTED"), "count")],
    ["Scheduled", sum(d.status.filter((s: any) => s._id === "SCHEDULED"), "count")],
    ["Completed", sum(d.status.filter((s: any) => s._id === "COMPLETED"), "count")],
    ["Revenue", `৳${sum(d.revenue, "amount")}`],
    ["Collected", `${sum(d.categories, "collected")} kg`],
    ["Recycled", `${sum(d.categories, "recycled")} kg`],
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Admin Overview</h1>
      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded-xl border bg-green-50 p-4">
            <p className="text-sm text-gray-600">{label}</p>
            <p className="text-2xl font-bold text-green-800">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Box title="Request Status">{pie(d.status.map((s: any) => ({ name: s._id, value: s.count })))}</Box>
        <Box title="Monthly Requests">{bar(d.monthly, "count")}</Box>
        <Box title="Monthly Revenue (৳)">{bar(d.revenue, "amount")}</Box>
        <Box title="Collected by Category (kg)">{bar(d.categories, "collected")}</Box>
        <Box title="Recycled vs Non-recycled">
          {pie([
            { name: "Recycled", value: sum(d.categories, "recycled") },
            { name: "Non-recycled", value: sum(d.categories, "nonRecycled") },
          ])}
        </Box>
        <Box title="Requests by Area">{bar(d.areas, "count")}</Box>
        <Box title="Recycling Center Performance (kg)">{bar(d.centers, "recycled")}</Box>
      </div>
    </div>
  );
}