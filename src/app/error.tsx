"use client";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="grid min-h-screen place-items-center p-4 text-center">
      <div className="space-y-3">
        <h1 className="text-6xl font-bold text-red-500">500</h1>
        <p className="text-slate-600">সার্ভারে সমস্যা হয়েছে। আবার চেষ্টা করুন।</p>
        <Button onClick={reset}>Try again</Button>
      </div>
    </div>
  );
}