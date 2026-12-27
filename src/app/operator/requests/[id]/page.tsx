"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const SLOTS = ["09:00 - 12:00", "12:00 - 15:00", "15:00 - 18:00"];

export default function OperatorRequestDetails() {
  const { id } = useParams<{ id: string }>();
  const [r, setR] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");
  const [proof, setProof] = useState<File | null>(null);

  const today = new Date().toISOString().split("T")[0];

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

  const schedule = async () => {
    if (!date || !slot) return toast.error("Date ও slot দিন");
    setBusy(true);
    try {
      await apiFetch(`/operator-requests/${id}/schedule`, {
        method: "PATCH",
        body: JSON.stringify({ date, slot }),
      });
      toast.success("Pickup scheduled");
      load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const onProof = (f: File | null) => {
    if (!f) return setProof(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type))
      return toast.error("শুধু JPG, PNG বা WEBP");
    if (f.size > 2 * 1024 * 1024) return toast.error("ছবি ২MB-এর বেশি হতে পারবে না");
    setProof(f);
  };

  const collect = async () => {
    const parsed: Record<string, number> = {};
    for (const it of r.items) {
      const w = parseFloat(weights[it._id] || "");
      if (!(w > 0)) return toast.error(`${it.categoryName}-এর actual weight দিন`);
      parsed[it._id] = w;
    }
    const fd = new FormData();
    fd.append("weights", JSON.stringify(parsed));
    if (notes) fd.append("notes", notes);
    if (proof) fd.append("proof", proof);

    setBusy(true);
    try {
      await apiFetch(`/operator-requests/${id}/collect`, { method: "PATCH", body: fd });
      toast.success("Collection recorded, final fee calculated");
      load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Skeleton className="h-64 w-full" />;
  if (!r) return <p>Request পাওয়া যায়নি।</p>;

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{r.requestNo}</h1>
        <div className="flex gap-2">
          <Badge>{r.status}</Badge>
          <Badge variant="secondary">{r.paymentStatus}</Badge>
        </div>
      </div>

      <div className="rounded-lg border p-4 text-sm space-y-1">
        <p className="font-semibold">Customer & pickup</p>
        <p>{r.customerName} | {r.customerPhone}</p>
        <p>{r.pickup.address}, {r.pickup.areaName}, {r.pickup.city}</p>
        <p>Preferred: {new Date(r.pickup.preferredDate).toLocaleDateString()} ({r.pickup.preferredSlot})</p>
        {r.pickup.instructions && <p>Instructions: {r.pickup.instructions}</p>}
        {r.schedule?.date && (
          <p>Confirmed: {new Date(r.schedule.date).toLocaleDateString()} ({r.schedule.slot})</p>
        )}
      </div>

      <div className="rounded-lg border p-4 text-sm space-y-1">
        <p className="font-semibold">Waste</p>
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
        {r.finalFee != null && <p className="pt-2 font-semibold">Final fee: ৳{r.finalFee.toFixed(2)}</p>}
      </div>

      {["APPROVED", "SCHEDULED"].includes(r.status) && (
        <div className="space-y-3 rounded-lg border p-4">
          <p className="font-semibold">Confirm pickup schedule</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Date</Label>
              <Input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Time slot</Label>
              <select className="w-full rounded-md border bg-background p-2 text-sm" value={slot}
                onChange={(e) => setSlot(e.target.value)}>
                <option value="">-- Select --</option>
                {SLOTS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <Button onClick={schedule} disabled={busy}>
            {busy ? "Saving..." : "Save schedule"}
          </Button>
        </div>
      )}

      {r.status === "SCHEDULED" && (
        <div className="space-y-3 rounded-lg border p-4">
          <p className="font-semibold">Record collected waste</p>
          {r.items.map((it: any) => (
            <div key={it._id} className="space-y-1">
              <Label>{it.categoryName} actual weight (kg)</Label>
              <Input type="number" min="0.1" step="0.1" value={weights[it._id] || ""}
                onChange={(e) => setWeights({ ...weights, [it._id]: e.target.value })} />
            </div>
          ))}
          <div className="space-y-1">
            <Label>Collection proof image (optional)</Label>
            <Input type="file" accept="image/*" onChange={(e) => onProof(e.target.files?.[0] || null)} />
          </div>
          <div className="space-y-1">
            <Label>Notes (optional)</Label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <Button onClick={collect} disabled={busy}>
            {busy ? "Saving..." : "Submit collection"}
          </Button>
        </div>
      )}
    </div>
  );
}