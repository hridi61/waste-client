"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

export default function PaymentCancel() {
  const [requestId, setRequestId] = useState("");

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("request");
    if (!id) return;
    setRequestId(id);
    apiFetch(`/payments/cancel/${id}`, { method: "PATCH" }).catch(() => {});
  }, []);

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Payment বাতিল হয়েছে</h1>
      <Link
        href={requestId ? `/dashboard/requests/${requestId}` : "/dashboard/requests"}
        className="text-green-600 underline"
      >
        আবার চেষ্টা করো
      </Link>
    </div>
  );
}