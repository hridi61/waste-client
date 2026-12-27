"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function PaymentsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<any>(null);

  useEffect(() => {
    apiFetch("/payments/mine")
      .then((r) => setItems(r.data))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton className="h-64 w-full" />;

  const date = (p: any) => new Date(p.paidAt || p.createdAt).toLocaleString();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Payments</h1>
      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Request</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Transaction ID</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((p) => (
              <TableRow key={p._id}>
                <TableCell>{p.requestNo}</TableCell>
                <TableCell>৳{p.amount}</TableCell>
                <TableCell>{p.method}</TableCell>
                <TableCell className="text-xs">{p.transactionId || "-"}</TableCell>
                <TableCell><Badge>{p.status}</Badge></TableCell>
                <TableCell>{date(p)}</TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="outline" onClick={() => setView(p)}>View Details</Button>
                </TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center">কোনো payment নেই</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!view} onOpenChange={(v) => !v && setView(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Payment Details</DialogTitle></DialogHeader>
          {view && (
            <div className="space-y-2 break-all text-sm">
              <p>Request: {view.requestNo}</p>
              <p>Amount: ৳{view.amount}</p>
              <p>Method: {view.method}</p>
              <p>Status: {view.status}</p>
              <p>Transaction ID: {view.transactionId || "-"}</p>
              <p>Date: {date(view)}</p>
              <Link href={`/dashboard/requests/${view.requestId}`} className="text-green-700 underline">
                Request দেখো
              </Link>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}