"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function PaymentsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sel, setSel] = useState<any>(null);

  useEffect(() => {
    apiFetch("/payments/mine")
      .then((r) => setItems(r.data))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton className="h-64 w-full" />;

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
                <TableCell>
                  <Link href={`/dashboard/requests/${p.requestId}`} className="text-green-700 underline">
                    {p.requestNo}
                  </Link>
                </TableCell>
                <TableCell>৳{p.amount}</TableCell>
                <TableCell>{p.method}</TableCell>
                <TableCell className="text-xs">{p.transactionId || "-"}</TableCell>
                <TableCell><Badge>{p.status}</Badge></TableCell>
                <TableCell>{new Date(p.paidAt || p.createdAt).toLocaleDateString()}</TableCell>
                <TableCell className="text-right"><Button size="sm" variant="outline" onClick={() => setSel(p)}>View Details</Button></TableCell>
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
      <Dialog open={!!sel} onOpenChange={(v) => !v && setSel(null)}>
        <DialogContent>
         <DialogHeader><DialogTitle>Payment Details</DialogTitle></DialogHeader>
         {sel && (
          <div className="space-y-2 text-sm">
            <p>Request: {sel.requestNo}</p>
            <p>Transaction ID: {sel.transactionId || "-"}</p>
            <p>Amount: ৳{sel.amount}</p>
            <p>Method: {sel.method}</p>
            <p>Status: {sel.status}</p>
            <p>Date: {new Date(sel.paidAt || sel.createdAt).toLocaleString()}</p>
          </div>
         )}
        </DialogContent>
      </Dialog>
    </div>
  );
}