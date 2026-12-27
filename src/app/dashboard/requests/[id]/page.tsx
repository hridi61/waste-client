"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const FLOW = ["REQUESTED","APPROVED","SCHEDULED","COLLECTED","AWAITING_PAYMENT","PAID","COMPLETED"];

export default function RequestDetails() {
  const { id } = useParams<{ id: string }>();
  const [r, setR] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch(`/requests/${id}`);
      setR(res.data);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const cancel = async () => {
    if (!confirm("এই request cancel করবেন?")) return;
    try {
      await apiFetch(`/requests/${id}/cancel`, { method: "PATCH" });
      toast.success("Request cancelled");
      load();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

    const pay = async () => {
    try {
      const res = await apiFetch("/payments/create-session", {
        method: "POST",
        body: JSON.stringify({ requestId: id }),
      });
      window.location.href = res.url;
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  if (loading) return <Skeleton className="h-64 w-full" />;
  if (!r) return <p>Request পাওয়া যায়নি।</p>;

  const currentIdx = FLOW.indexOf(r.status);
  const canCancel = ["REQUESTED", "APPROVED", "SCHEDULED"].includes(r.status);

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{r.requestNo}</h1>
        <div className="flex gap-2">
          <Badge>{r.status}</Badge>
          <Badge variant="secondary">{r.paymentStatus}</Badge>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        {FLOW.map((s, i) => (
          <span key={s} className={`rounded-full px-3 py-1 ${i <= currentIdx ? "bg-green-600 text-white" : "bg-muted"}`}>
            {s}
          </span>
        ))}
      </div>
      {r.status === "REJECTED" && (
        <p className="rounded border border-red-300 bg-red-50 p-3 text-sm">Rejected: {r.rejectionReason}</p>
      )}

      <div className="rounded-lg border p-4 text-sm space-y-2">
        <p className="font-semibold">Waste details</p>
        <div className="flex flex-wrap gap-2">
          {r.items.map((it: any) => it.image?.url && (
            <img key={it._id} src={it.image.url} alt={it.categoryName} className="h-20 w-20 rounded-lg object-cover" />
          ))}
        </div>
        {r.items.map((it: any) => (
          <div key={it._id} className="flex justify-between">
            <span>{it.categoryName} (৳{it.unitPrice}/kg)</span>
            <span>
              Est: {it.estimatedWeight} kg
              {it.actualWeight != null && ` | Actual: ${it.actualWeight} kg`}
            </span>
          </div>
        ))}
      </div>

      <div className="rounded-lg border p-4 text-sm space-y-1">
        <p>Address: {r.pickup.address}, {r.pickup.areaName}, {r.pickup.city}</p>
        <p>Preferred: {new Date(r.pickup.preferredDate).toLocaleDateString()} ({r.pickup.preferredSlot})</p>
        {r.schedule?.date && <p>Scheduled: {new Date(r.schedule.date).toLocaleDateString()} ({r.schedule.slot})</p>}
        <p>Operator: {r.operatorName || "এখনো assign হয়নি"}</p>
        <p>Estimated fee: ৳{r.estimatedFee?.toFixed(2)}</p>
        <p>Final fee: {r.finalFee != null ? `৳${r.finalFee.toFixed(2)}` : "-"}</p>
        {r.collectionNotes && <p>Notes: {r.collectionNotes}</p>}
        {r.proofImage?.url && (
          <div className="pt-2">
            <p className="mb-1">Collection proof:</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={r.proofImage.url} alt="Collection proof" className="h-40 rounded-lg border object-cover" />
            </div>
          )}
      </div>

            {r.items.some((it: any) => it.processingStatus === "PROCESSED") && (
        <div className="rounded-lg border p-4 text-sm space-y-1">
          <p className="font-semibold">Recycling summary</p>
          {r.items.map((it: any) => (
            <p key={it._id}>
              {it.categoryName}: Recyclable {it.recyclableWeight ?? "-"} kg,
              Non-recyclable {it.nonRecyclableWeight ?? "-"} kg
            </p>
          ))}
        </div>
      )}

            {r.status === "AWAITING_PAYMENT" && (
        <Button onClick={pay}>Pay Now ৳{r.finalFee}</Button>
      )}

      {canCancel && <Button variant="destructive" onClick={cancel}>Cancel Request</Button>}
    </div>
  );
}