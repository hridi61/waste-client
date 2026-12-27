"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const STATUSES = ["APPROVED","SCHEDULED","COLLECTED","AWAITING_PAYMENT","PAID","COMPLETED","CANCELLED"];

export default function OperatorRequests() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(
        `/operator-requests?page=${page}&limit=8&search=${search}&status=${status}&sort=${sort}`
      );
      setItems(res.data);
      setTotalPages(res.meta.totalPages || 1);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, status, sort]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Assigned Requests</h1>
      <div className="flex flex-wrap gap-2">
        <select className="rounded-md border bg-background p-2 text-sm" value={sort}
          onChange={(e) => { setPage(1); setSort(e.target.value); }}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
        <Input placeholder="Request no / customer..." className="max-w-xs" value={search}
          onChange={(e) => { setPage(1); setSearch(e.target.value); }} />
        <select className="rounded-md border bg-background p-2 text-sm" value={status}
          onChange={(e) => { setPage(1); setStatus(e.target.value); }}>
          <option value="">All status</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Request</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Preferred</TableHead>
              <TableHead>Waste</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-8 w-full" /></TableCell></TableRow>
                ))
              : items.map((r) => (
                  <TableRow key={r._id}>
                    <TableCell className="font-medium">{r.requestNo}</TableCell>
                    <TableCell>{r.customerName}</TableCell>
                    <TableCell>{r.pickup.address}, {r.pickup.areaName}</TableCell>
                    <TableCell>{new Date(r.pickup.preferredDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      {r.items.map((i: any) => `${i.categoryName} (${i.estimatedWeight}kg)`).join(", ")}
                    </TableCell>
                    <TableCell><Badge>{r.status}</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/operator/requests/${r._id}`}>Manage</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
            {!loading && items.length === 0 && (
              <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">কোনো assigned request নেই</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-end gap-2">
        <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</Button>
        <span className="text-sm">Page {page} / {totalPages}</span>
        <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
      </div>
    </div>
  );
}