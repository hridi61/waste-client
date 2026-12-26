import Link from "next/link";
import { Truck, ScanSearch, Recycle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getActiveCategories } from "@/lib/public-api";

const core = [
  { icon: Truck, t: "Doorstep Pickup", d: "নির্ধারিত সময়ে আপনার ঠিকানা থেকে বর্জ্য সংগ্রহ।" },
  { icon: ScanSearch, t: "Waste Sorting", d: "সংগৃহীত বর্জ্য ক্যাটাগরি অনুযায়ী বাছাই।" },
  { icon: Recycle, t: "Recycling Processing", d: "রিসাইকেলযোগ্য অংশ প্রক্রিয়াজাত করা হয়।" },
];

export default async function Services() {
  const categories = await getActiveCategories();
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12">
      <div className="text-center">
        <h1 className="text-4xl font-bold">Our Services</h1>
        <p className="mt-2 text-slate-600">আমরা যেসব সেবা দিই</p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {core.map(({ icon: Icon, t, d }) => (
          <div key={t} className="rounded-xl border bg-green-50 p-6">
            <Icon className="mb-3 h-8 w-8 text-green-600" />
            <h3 className="font-semibold">{t}</h3>
            <p className="mt-1 text-sm text-slate-600">{d}</p>
          </div>
        ))}
      </div>

      <div>
        <h2 className="mb-5 text-2xl font-bold">Collection Services</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div key={c._id} className="flex flex-col overflow-hidden rounded-xl border bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.image?.url} alt={c.name} className="aspect-[4/3] w-full object-cover" />
              <div className="flex flex-1 flex-col gap-2 p-4">
                <h3 className="font-semibold">{c.name} Collection</h3>
                <p className="flex-1 text-sm text-slate-600">{c.description}</p>
                <p className="text-sm font-medium text-green-700">৳{c.pricePerKg} / kg</p>
                <Button asChild size="sm" className="bg-green-600 hover:bg-green-700">
                  <Link href="/dashboard/request-pickup">Request Pickup</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}