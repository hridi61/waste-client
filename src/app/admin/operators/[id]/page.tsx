"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function OperatorDetails() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch(`/operators/${id}`)
      .then((r) => setData(r.data))
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p>{error}</p>;
  if (!data) return <Skeleton className="h-64 w-full" />;

  const { operator: op, requests } = data;
  const items = requests.flatMap((r: any) => r.items);
  const sum = (key: string) => items.reduce((a: number, i: any) => a + (i[key] || 0), 0);
  const count = (...s: string[]) => requests.filter((r: any) => s.includes(r.status)).length;

  const cards = [
    ["Assigned", requests.length],
    ["Pending", count("APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID")],
    ["Completed", count("COMPLETED")],
    ["Collected", `${sum("actualWeight")} kg`],
    ["Recycled", `${sum("recyclableWeight")} kg`],
  ];

  return (
    <div className="space-y-5">
      <Link href="/admin/operators" className="text-sm text-green-700 underline">← Back</Link>
      <div>
        <h1 className="text-2xl font-bold">{op.name}</h1>
        <p className="text-sm text-gray-600">{op.email} | {op.phone || "-"}</p>
        <Badge>{op.isActive === false ? "Inactive" : "Active"}</Badge>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded-xl border bg-green-50 p-4">
            <p className="text-sm text-gray-600">{label}</p>
            <p className="text-2xl font-bold text-green-800">{value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border p-4">
        <h2 className="mb-2 font-semibold">Assigned Requests</h2>
        {requests.map((r: any) => (
          <div key={r._id} className="flex flex-wrap justify-between gap-2 border-t py-2 text-sm">
            <span>{r.requestNo} | {r.customerName} | {r.pickup?.areaName}</span>
            <Badge>{r.status}</Badge>
          </div>
        ))}
        {requests.length === 0 && <p className="text-sm">কোনো request নেই।</p>}
      </div>
    </div>
  );
}