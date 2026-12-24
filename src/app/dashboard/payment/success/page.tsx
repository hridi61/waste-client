"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

export default function PaymentSuccess() {
  const [msg, setMsg] = useState("Payment যাচাই হচ্ছে...");
  const [requestId, setRequestId] = useState("");

  useEffect(() => {
    const sid = new URLSearchParams(window.location.search).get("session_id");
    apiFetch(`/payments/verify/${sid}`)
      .then((r) => {
        setRequestId(r.requestId);
        setMsg(r.paid ? "✅ Payment সফল হয়েছে" : "Payment এখনো নিশ্চিত হয়নি");
      })
      .catch((e) => setMsg(e.message));
  }, []);

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">{msg}</h1>
      <Link
        href={requestId ? `/dashboard/requests/${requestId}` : "/dashboard/requests"}
        className="text-green-600 underline"
      >
        Request দেখো
      </Link>
    </div>
  );
}