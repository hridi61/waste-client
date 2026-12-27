"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function RecyclingPage() {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [centers, setCenters] = useState<any[]>([]);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch("/recycling");
      setItems(res.data);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    apiFetch("/recycling/centers").then((r) => setCenters(r.data)).catch((e) => toast.error(e.message));
  }, []);

  const set = (itemId: string, key: string, value: string) =>
    setForm((f) => ({ ...f, [itemId]: { ...f[itemId], [key]: value } }));

  const save = async (requestId: string, itemId: string) => {
    const v = form[itemId] || {};
    if (!v.recyclable || !v.nonRecyclable)
      return toast.error("দুটো weight-ই দিন (না থাকলে 0)");
    try {
      await apiFetch(`/recycling/${requestId}/items/${itemId}`, {
        method: "PATCH",
        body: JSON.stringify({
          recyclableWeight: Number(v.recyclable),
          nonRecyclableWeight: Number(v.nonRecyclable),
          recyclingCenter: v.center || undefined,
          processingNotes: v.notes || undefined,
        }),
      });
      toast.success("Saved");
      load();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const complete = async (requestId: string) => {
    try {
      await apiFetch(`/recycling/${requestId}/complete`, { method: "PATCH" });
      toast.success("Request completed");
      load();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  if (loading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="max-w-4xl space-y-4">
      <h1 className="text-2xl font-bold">Recycling Processing</h1>
      {items.length === 0 && <p>কোনো paid request নেই।</p>}

      {items.map((r) => (
        <div key={r._id} className="space-y-3 rounded-lg border p-4">
          <div className="flex justify-between">
            <p className="font-semibold">{r.requestNo} ({r.customerName})</p>
            <Badge>{r.status}</Badge>
          </div>

          {r.items.map((it: any) => (
            <div key={it._id} className="space-y-2 border-t pt-2 text-sm">
              <p>{it.categoryName}: collected {it.actualWeight} kg</p>
              {it.processingStatus === "PROCESSED" ? (
                <p className="text-green-700">
                  Recyclable {it.recyclableWeight} kg | Non-recyclable {it.nonRecyclableWeight} kg
                  {it.recyclingCenter && ` | ${it.recyclingCenter}`}
                </p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input type="number" min="0" step="0.1" placeholder="Recyclable kg"
                    onChange={(e) => set(it._id, "recyclable", e.target.value)} />
                  <Input type="number" min="0" step="0.1" placeholder="Non-recyclable kg"
                    onChange={(e) => set(it._id, "nonRecyclable", e.target.value)} />
                  <select className="rounded-md border bg-background p-2 text-sm"
                    onChange={(e) => set(it._id, "center", e.target.value)}>
                    <option value="">Recycling center (optional)</option>
                    {centers.map((c) => (
                      <option key={c._id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                  <Input placeholder="Notes (optional)"
                    onChange={(e) => set(it._id, "notes", e.target.value)} />
                  <Button size="sm" onClick={() => save(r._id, it._id)}>Save</Button>
                </div>
              )}
            </div>
          ))}

          {r.status === "PAID" &&
            r.items.every((i: any) => i.processingStatus === "PROCESSED") && (
              <Button onClick={() => complete(r._id)}>Mark Completed</Button>
            )}
        </div>
      ))}
    </div>
  );
}