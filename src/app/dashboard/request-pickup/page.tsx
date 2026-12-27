"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import ImageUpload from "@/components/ImageUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";

type Category = { _id: string; name: string; pricePerKg: number; description: string; image: { url: string } };
type Area = { _id: string; name: string; city: string };
type Line = { weight: string; description: string; image?: string };

const SLOTS = ["09:00 - 12:00", "12:00 - 15:00", "15:00 - 18:00"];

export default function RequestPickup() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selected, setSelected] = useState<Record<string, Line>>({});
  const [pickup, setPickup] = useState({
    address: "", areaId: "", preferredDate: "", preferredSlot: "", instructions: "",
  });

  useEffect(() => {
    (async () => {
      try {
        const [c, a] = await Promise.all([
          apiFetch("/categories?active=true&limit=50"),
          apiFetch("/areas?active=true&limit=100"),
        ]);
        setCategories(c.data);
        setAreas(a.data);
      } catch (e: any) {
        toast.error(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const toggle = (id: string) => {
    const next = { ...selected };
    if (next[id]) delete next[id];
    else next[id] = { weight: "", description: "" };
    setSelected(next);
  };

  const chosen = categories.filter((c) => selected[c._id]);
  const estimate = chosen.reduce(
    (sum, c) => sum + c.pricePerKg * (parseFloat(selected[c._id].weight) || 0), 0
  );
  const area = areas.find((a) => a._id === pickup.areaId);
  const today = new Date().toISOString().split("T")[0];

  const next = () => {
    if (step === 1 && chosen.length === 0) return toast.error("কমপক্ষে একটি category বেছে নিন");
    if (step === 2) {
      const bad = chosen.some((c) => !(parseFloat(selected[c._id].weight) >= 0.1));
      if (bad) return toast.error("প্রতিটি category-র weight দিন (কমপক্ষে 0.1 kg)");
    }
    if (step === 3) {
      if (pickup.address.length < 5) return toast.error("সঠিক address দিন");
      if (!pickup.areaId) return toast.error("Area বেছে নিন");
      if (!pickup.preferredDate) return toast.error("Pickup date দিন");
      if (pickup.preferredDate < today) return toast.error("আজ বা ভবিষ্যতের date দিন");
      if (!pickup.preferredSlot) return toast.error("Time slot বেছে নিন");
    }
    setStep(step + 1);
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      const res = await apiFetch("/requests", {
        method: "POST",
        body: JSON.stringify({
          items: chosen.map((c) => ({
            categoryId: c._id,
            estimatedWeight: parseFloat(selected[c._id].weight),
            description: selected[c._id].description || undefined,
            imageUrl: selected[c._id].image || undefined,
          })),
          pickup: { ...pickup, instructions: pickup.instructions || undefined },
        }),
      });
      toast.success(`Request submitted: ${res.data.requestNo}`);
      router.push(`/dashboard/requests/${res.data._id}`);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-2xl font-bold">Request Waste Pickup</h1>
      <div className="flex gap-2 text-xs">
        {["Categories", "Quantity", "Pickup", "Review"].map((s, i) => (
          <span key={s} className={`rounded-full px-3 py-1 ${step === i + 1 ? "bg-green-600 text-white" : "bg-muted"}`}>
            {i + 1}. {s}
          </span>
        ))}
      </div>

      {step === 1 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {categories.map((c) => (
            <button
              key={c._id}
              type="button"
              onClick={() => toggle(c._id)}
              className={`flex items-center gap-3 rounded-lg border p-3 text-left ${selected[c._id] ? "border-green-600 bg-green-50" : ""}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.image?.url} alt={c.name} className="h-14 w-14 rounded object-cover" />
              <div>
                <p className="font-medium">{c.name}</p>
                <p className="text-sm text-muted-foreground">৳{c.pricePerKg} / kg</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          {chosen.map((c) => (
            <div key={c._id} className="space-y-2 rounded-lg border p-3">
              <p className="font-medium">{c.name} (৳{c.pricePerKg}/kg)</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label>Estimated weight (kg)</Label>
                  <Input
                    type="number" min="0.1" step="0.1"
                    value={selected[c._id].weight}
                    onChange={(e) => setSelected({ ...selected, [c._id]: { ...selected[c._id], weight: e.target.value } })}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Description (optional)</Label>
                  <Input
                    value={selected[c._id].description}
                    onChange={(e) => setSelected({ ...selected, [c._id]: { ...selected[c._id], description: e.target.value } })}
                  />
                </div>
              </div>
              <ImageUpload label="Waste image (optional)" value={selected[c._id].image}
                onChange={(image) => setSelected((prev) => ({ ...prev, [c._id]: { ...prev[c._id], image } }))} />
            </div>
          ))}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Pickup address</Label>
            <Textarea value={pickup.address} onChange={(e) => setPickup({ ...pickup, address: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label>Area</Label>
            <select
              className="w-full rounded-md border bg-background p-2 text-sm"
              value={pickup.areaId}
              onChange={(e) => setPickup({ ...pickup, areaId: e.target.value })}
            >
              <option value="">-- Select area --</option>
              {areas.map((a) => (
                <option key={a._id} value={a._id}>{a.name}, {a.city}</option>
              ))}
            </select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Preferred date</Label>
              <Input type="date" min={today} value={pickup.preferredDate} onChange={(e) => setPickup({ ...pickup, preferredDate: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Time slot</Label>
              <select
                className="w-full rounded-md border bg-background p-2 text-sm"
                value={pickup.preferredSlot}
                onChange={(e) => setPickup({ ...pickup, preferredSlot: e.target.value })}
              >
                <option value="">-- Select slot --</option>
                {SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <Label>Additional instructions (optional)</Label>
            <Input value={pickup.instructions} onChange={(e) => setPickup({ ...pickup, instructions: e.target.value })} />
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-3 rounded-lg border p-4 text-sm">
          {chosen.map((c) => (
            <div key={c._id} className="flex justify-between">
              <span>{c.name}: {selected[c._id].weight} kg × ৳{c.pricePerKg}</span>
              <span>৳{(c.pricePerKg * parseFloat(selected[c._id].weight)).toFixed(2)}</span>
            </div>
          ))}
          <hr />
          <div className="flex justify-between font-semibold">
            <span>Estimated fee</span><span>৳{estimate.toFixed(2)}</span>
          </div>
          <p>Address: {pickup.address}, {area?.name}, {area?.city}</p>
          <p>Date: {pickup.preferredDate} | Slot: {pickup.preferredSlot}</p>
          {pickup.instructions && <p>Note: {pickup.instructions}</p>}
          <p className="text-xs text-muted-foreground">
            এটি আনুমানিক মূল্য। Operator আসল ওজন মাপার পর চূড়ান্ত fee নির্ধারিত হবে।
          </p>
          {estimate < 100 && (
            <p className="text-xs font-medium text-amber-700">
             সর্বনিম্ন অনলাইন পেমেন্ট ৳১০০। ফি এর চেয়ে কম হলে অ্যাডমিনের সাথে যোগাযোগ করুন।
            </p>
          )}
        </div>
      )}

      <div className="flex justify-between">
        <Button variant="outline" disabled={step === 1} onClick={() => setStep(step - 1)}>Back</Button>
        {step < 4 ? (
          <Button onClick={next}>Next</Button>
        ) : (
          <Button onClick={submit} disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Request"}
          </Button>
        )}
      </div>
    </div>
  );
}