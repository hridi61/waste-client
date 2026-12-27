"use client";
import { useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export default function ImageUpload({ value, onChange, label }: {
  value?: string; onChange: (url: string) => void; label: string;
}) {
  const [busy, setBusy] = useState(false);

  const pick = async (file?: File) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
      return toast.error("শুধু JPG, PNG বা WEBP");
    if (file.size > 2 * 1024 * 1024) return toast.error("ছবি ২MB-এর বেশি হতে পারবে না");
    const fd = new FormData();
    fd.append("image", file);
    setBusy(true);
    try {
      const res = await apiFetch("/uploads", { method: "POST", body: fd });
      onChange(res.data.url);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2 text-sm">
      <p className="font-medium">{label}</p>
      <input type="file" accept="image/*" disabled={busy}
        onChange={(e) => pick(e.target.files?.[0])} />
      {busy && <p>Uploading...</p>}
      {value && <img src={value} alt={label} className="h-20 w-20 rounded-lg object-cover" />}
    </div>
  );
}
