"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function WasteCategories() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sel, setSel] = useState<any>(null);

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/categories?active=true&limit=50&search=${search}`
        );
        setItems((await res.json()).data ?? []);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-12">
      <div className="text-center">
        <h1 className="text-4xl font-bold">Waste Categories</h1>
        <p className="mt-2 text-slate-600">আমরা যেসব বর্জ্য সংগ্রহ করি ও তার দাম</p>
      </div>
      <Input placeholder="Search category..." className="mx-auto max-w-sm" value={search}
        onChange={(e) => setSearch(e.target.value)} />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-72 w-full" />)
          : items.map((c) => (
              <div key={c._id} className="flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image?.url} alt={c.name} className="aspect-[4/3] w-full object-cover" />
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <h3 className="text-lg font-semibold">{c.name}</h3>
                  <p className="line-clamp-2 text-sm text-slate-600">{c.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {c.examples?.slice(0, 3).map((e: string) => <Badge key={e} variant="secondary">{e}</Badge>)}
                  </div>
                  <p className="font-medium text-green-700">৳{c.pricePerKg} / kg</p>
                  <div className="mt-auto flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setSel(c)}>Details</Button>
                    <Button asChild size="sm" className="bg-green-600 hover:bg-green-700">
                      <Link href="/dashboard/request-pickup">Request Pickup</Link>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
        {!loading && items.length === 0 && (
          <p className="col-span-full text-center text-slate-500">কোনো category পাওয়া যায়নি</p>
        )}
      </div>

      <Dialog open={!!sel} onOpenChange={(v) => !v && setSel(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{sel?.name}</DialogTitle></DialogHeader>
          {sel && (
            <div className="space-y-3 text-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sel.image?.url} alt={sel.name} className="aspect-[4/3] w-full rounded object-cover" />
              <p>{sel.description}</p>
              <div>
                <p className="mb-1 font-medium">Accepted waste:</p>
                <div className="flex flex-wrap gap-1">
                  {sel.examples?.map((e: string) => <Badge key={e} variant="secondary">{e}</Badge>)}
                </div>
              </div>
              <p className="font-semibold text-green-700">Price: ৳{sel.pricePerKg} per kg</p>
              <Button asChild className="w-full bg-green-600 hover:bg-green-700">
                <Link href="/dashboard/request-pickup">Request Pickup</Link>
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}