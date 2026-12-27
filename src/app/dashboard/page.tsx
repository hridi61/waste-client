"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function CustomerOverview() {
  const [requests, setRequests] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiFetch("/requests/mine?limit=100"), apiFetch("/payments/mine")])
      .then(([r, p]) => {
        setRequests(r.data);
        setTotal(r.meta.total);
        setPayments(p.data);
      })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton className="h-64 w-full" />;

  const count = (...s: string[]) => requests.filter((r) => s.includes(r.status)).length;
  const spent = payments.filter((p) => p.status === "PAID").reduce((a, p) => a + p.amount, 0);
  const collected = requests
    .flatMap((r) => r.items)
    .reduce((a: number, i: any) => a + (i.actualWeight || 0), 0);

  const cards = [
    ["Total Requests", total],
    ["Pending Requests", count("REQUESTED", "APPROVED")],
    ["Scheduled Pickups", count("SCHEDULED")],
    ["Completed Collections", count("COMPLETED")],
    ["Total Waste Collected", `${Math.round(collected * 100) / 100} kg`],
    ["Total Amount Paid", `৳${spent}`],
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Customer Overview</h1>
        <Button asChild className="bg-green-600 hover:bg-green-700">
          <Link href="/dashboard/request-pickup">+ New Request</Link>
        </Button>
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
        <h2 className="mb-2 font-semibold">Status Overview</h2>
        <div className="flex flex-wrap gap-2">
          {[...new Set(requests.map((r) => r.status))].map((s) => (
            <Badge key={s} variant="secondary">{s}: {count(s)}</Badge>
          ))}
        </div>
      </div>

      <div className="space-y-2 rounded-xl border p-4">
        <h2 className="font-semibold">Recent Requests</h2>
        {requests.slice(0, 5).map((r) => (
          <Link key={r._id} href={`/dashboard/requests/${r._id}`}
            className="flex items-center justify-between border-t py-2 text-sm">
            <span>{r.requestNo}</span>
            <Badge>{r.status}</Badge>
          </Link>
        ))}
        {requests.length === 0 && <p className="text-sm">এখনো কোনো request নেই।</p>}
      </div>
    </div>
  );
}