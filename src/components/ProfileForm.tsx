"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient, useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import ImageUpload from "@/components/ImageUpload";

export default function ProfileForm() {
  const router = useRouter();
  const { data, isPending } = useSession();
  const user: any = data?.user;
  const [form, setForm] = useState({ name: "", phone: "", image: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) setForm({ name: user.name || "", phone: user.phone || "", image: user.image || "" });
  }, [user?.id]);

  const save = async () => {
    if (form.name.trim().length < 2) return toast.error("নাম দিতে হবে");
    if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(form.phone)) return toast.error("সঠিক বাংলাদেশি নম্বর দাও");
    setSaving(true);
    const { error } = await authClient.updateUser({
      name: form.name.trim(), phone: form.phone, image: form.image || null,
    } as any);
    setSaving(false);
    if (error) return toast.error(error.message || "Update failed");
    toast.success("Profile updated");
    router.refresh();
  };

  if (isPending) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="max-w-md space-y-4">
      <h1 className="text-2xl font-bold">My Profile</h1>
      <ImageUpload label="Profile image" value={form.image}
        onChange={(image) => setForm((f) => ({ ...f, image }))} />
      <div className="space-y-1">
        <Label>Email</Label>
        <Input value={user?.email || ""} disabled />
      </div>
      <div className="space-y-1">
        <Label>Name</Label>
        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>
      <div className="space-y-1">
        <Label>Phone</Label>
        <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </div>
      <Button onClick={save} disabled={saving} className="bg-green-600 hover:bg-green-700">
        {saving ? "Saving..." : "Save changes"}
      </Button>
    </div>
  );
}
