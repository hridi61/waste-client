"use client";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const STATUSES = ["REQUESTED","APPROVED","REJECTED","SCHEDULED","COLLECTED","AWAITING_PAYMENT","PAID","COMPLETED","CANCELLED"];
const PAY = ["UNPAID","PENDING","PAID","FAILED"];

export default function AdminRequests() {
  const [items, setItems] = useState<any[]>([]);
  const [operators, setOperators] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [pay, setPay] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [view, setView] = useState<any>(null);
  const [assignFor, setAssignFor] = useState<any>(null);
  const [operatorId, setOperatorId] = useState("");
  const [rejectFor, setRejectFor] = useState<any>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(
        `/requests?page=${page}&limit=8&search=${search}&status=${status}&paymentStatus=${pay}&sort=${sort}`
      );
      setItems(res.data);
      setTotalPages(res.meta.totalPages || 1);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, status, pay, sort]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    apiFetch("/operators?status=active&limit=100")
      .then((r) => setOperators(r.data))
      .catch(() => {});
  }, []);

  const assign = async () => {
    if (!operatorId) return toast.error("Operator বেছে নিন");
    setBusy(true);
    try {
      await apiFetch(`/requests/${assignFor._id}/approve`, {
        method: "PATCH",
        body: JSON.stringify({ operatorId }),
      });
      toast.success("Operator assigned");
      setAssignFor(null);
      setOperatorId("");
      load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const cancel = async (id: string) => {
    if (!confirm("এই request cancel করবেন?")) return;
    try {
      await apiFetch("/requests/" + id + "/admin-cancel", { method: "PATCH" });
      toast.success("Request cancelled");
      load();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const reject = async () => {
    setBusy(true);
    try {
      await apiFetch(`/requests/${rejectFor._id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      });
      toast.success("Request rejected");
      setRejectFor(null);
      setReason("");
      load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Collection Requests</h1>

      <div className="flex flex-wrap gap-2">
        <select className="rounded-md border bg-background p-2 text-sm" value={sort}
          onChange={(e) => { setPage(1); setSort(e.target.value); }}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
        <Input placeholder="Request no / customer name..." className="max-w-xs" value={search}
          onChange={(e) => { setPage(1); setSearch(e.target.value); }} />
        <select className="rounded-md border bg-background p-2 text-sm" value={status}
          onChange={(e) => { setPage(1); setStatus(e.target.value); }}>
          <option value="">All status</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="rounded-md border bg-background p-2 text-sm" value={pay}
          onChange={(e) => { setPage(1); setPay(e.target.value); }}>
          <option value="">All payment</option>
          {PAY.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Request</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Area</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Operator</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-8 w-full" /></TableCell></TableRow>
                ))
              : items.map((r) => {
                  const canAssign = ["REQUESTED", "APPROVED", "SCHEDULED"].includes(r.status);
                  return (
                    <TableRow key={r._id}>
                      <TableCell className="font-medium">{r.requestNo}</TableCell>
                      <TableCell>{r.customerName}</TableCell>
                      <TableCell>{r.pickup?.areaName}</TableCell>
                      <TableCell><Badge>{r.status}</Badge></TableCell>
                      <TableCell><Badge variant="secondary">{r.paymentStatus}</Badge></TableCell>
                      <TableCell>{r.operatorName || "-"}</TableCell>
                      <TableCell className="text-right space-x-2 whitespace-nowrap">
                        <Button size="sm" variant="outline" onClick={() => setView(r)}>View</Button>
                        {canAssign && (
                          <Button size="sm" onClick={() => { setAssignFor(r); setOperatorId(r.operatorId || ""); }}>
                            {r.status === "REQUESTED" ? "Approve" : "Reassign"}
                          </Button>
                        )}
                        {canAssign && (
                          <><Button size="sm" variant="destructive" onClick={() => setRejectFor(r)}>Reject</Button> <Button size="sm" variant="outline" onClick={() => cancel(r._id)}>Cancel</Button></>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
            {!loading && items.length === 0 && (
              <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">কোনো request নেই</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-end gap-2">
        <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</Button>
        <span className="text-sm">Page {page} / {totalPages}</span>
        <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
      </div>

      {/* View */}
      <Dialog open={!!view} onOpenChange={(v) => !v && setView(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{view?.requestNo}</DialogTitle></DialogHeader>
          {view && (
            <div className="space-y-2 text-sm">
              <p>Customer: {view.customerName} ({view.customerPhone})</p>
              <p>Address: {view.pickup.address}, {view.pickup.areaName}, {view.pickup.city}</p>
              <p>Preferred: {new Date(view.pickup.preferredDate).toLocaleDateString()} ({view.pickup.preferredSlot})</p>
              {view.items.map((it: any) => (
                <p key={it._id}>
                  {it.categoryName}: est {it.estimatedWeight} kg
                  {it.actualWeight != null && `, actual ${it.actualWeight} kg`}
                  {it.processingStatus === "PROCESSED" &&
                    ` | recyclable ${it.recyclableWeight} kg, non-recyclable ${it.nonRecyclableWeight} kg`}
                </p>
              ))}
              <p>Estimated: ৳{view.estimatedFee?.toFixed(2)} | Final: {view.finalFee != null ? `৳${view.finalFee.toFixed(2)}` : "-"}</p>
              {view.rejectionReason && <p>Reason: {view.rejectionReason}</p>}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Assign */}
      <Dialog open={!!assignFor} onOpenChange={(v) => !v && setAssignFor(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Assign operator: {assignFor?.requestNo}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Label>Operator</Label>
            <select className="w-full rounded-md border bg-background p-2 text-sm" value={operatorId}
              onChange={(e) => setOperatorId(e.target.value)}>
              <option value="">-- Select operator --</option>
              {operators.map((o) => <option key={o._id} value={o._id}>{o.name} ({o.email})</option>)}
            </select>
            <Button className="w-full" onClick={assign} disabled={busy}>
              {busy ? "Saving..." : "Confirm"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reject */}
      <Dialog open={!!rejectFor} onOpenChange={(v) => !v && setRejectFor(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Reject: {rejectFor?.requestNo}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Label>Rejection reason</Label>
            <Input value={reason} onChange={(e) => setReason(e.target.value)} />
            <Button variant="destructive" className="w-full" onClick={reject} disabled={busy}>
              {busy ? "Saving..." : "Reject Request"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}