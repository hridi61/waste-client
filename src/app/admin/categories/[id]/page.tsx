"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function CategoryDetails() {
  const { id } = useParams<{ id: string }>();
  const [c, setC] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch(`/categories/${id}`)
      .then((r) => setC(r.data))
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p>{error}</p>;
  if (!c) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="max-w-xl space-y-4">
      <Link href="/admin/categories" className="text-sm text-green-700 underline">← Back</Link>
      <h1 className="text-2xl font-bold">{c.name}</h1>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={c.image?.url} alt={c.name} className="aspect-[4/3] w-full rounded-xl object-cover" />
      <Badge>{c.isActive ? "Active" : "Inactive"}</Badge>
      <p>{c.description}</p>
      <p className="font-semibold text-green-700">৳{c.pricePerKg} / kg</p>
      <div className="flex flex-wrap gap-2">
        {c.examples?.map((e: string) => <Badge key={e} variant="secondary">{e}</Badge>)}
      </div>
      <p className="text-sm text-gray-600">Created: {new Date(c.createdAt).toLocaleDateString()}</p>
    </div>
  );
}