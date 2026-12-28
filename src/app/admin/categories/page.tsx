"use client";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner"; import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

type Category = {
  _id: string;
  name: string;
  description: string;
  pricePerKg: number;
  isActive: boolean;
  examples: string[];
  image: { url: string };
};

export default function AdminCategories() {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "", description: "", pricePerKg: "", examples: "", isActive: true,
  });
  const [file, setFile] = useState<File | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/categories?page=${page}&limit=8&search=${search}`);
      setItems(res.data);
      setTotalPages(res.meta.totalPages || 1);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", description: "", pricePerKg: "", examples: "", isActive: true });
    setFile(null);
    setOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    setForm({
      name: c.name,
      description: c.description,
      pricePerKg: String(c.pricePerKg),
      examples: c.examples.join(", "),
      isActive: c.isActive,
    });
    setFile(null);
    setOpen(true);
  };

  const onFile = (f: File | null) => {
    if (!f) return setFile(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type))
      return toast.error("শুধু JPG, PNG বা WEBP দাও");
    if (f.size > 2 * 1024 * 1024) return toast.error("ছবি ২MB-এর বেশি হতে পারবে না");
    setFile(f);
  };

  const save = async () => {
    if (!form.name || form.description.length < 10 || form.pricePerKg === "")
      return toast.error("Name, description (১০+ অক্ষর) ও price দিতে হবে");
    if (!editing && !file) return toast.error("Category image বাধ্যতামূলক");

    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("description", form.description);
    fd.append("pricePerKg", form.pricePerKg);
    fd.append("isActive", String(form.isActive));
    fd.append(
      "examples",
      JSON.stringify(form.examples.split(",").map((s) => s.trim()).filter(Boolean))
    );
    if (file) fd.append("image", file);

    setSaving(true);
    try {
      await apiFetch(editing ? `/categories/${editing._id}` : "/categories", {
        method: editing ? "PATCH" : "POST",
        body: fd,
      });
      toast.success(editing ? "Category updated" : "Category created");
      setOpen(false);
      load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!deleteId) return;
    try {
      const res = await apiFetch(`/categories/${deleteId}`, { method: "DELETE" });
      toast.success(res.message);
      load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Waste Categories</h1>
        <Button onClick={openCreate}>+ Add Category</Button>
      </div>

      <Input
        placeholder="Search by name..."
        value={search}
        onChange={(e) => { setPage(1); setSearch(e.target.value); }}
        className="max-w-sm"
      />

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Price/kg</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={5}><Skeleton className="h-10 w-full" /></TableCell>
                  </TableRow>
                ))
              : items.map((c) => (
                  <TableRow key={c._id}>
                    <TableCell>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.image?.url} alt={c.name} className="h-12 w-12 rounded object-cover" />
                    </TableCell>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell>৳{c.pricePerKg}</TableCell>
                    <TableCell>
                      <Badge variant={c.isActive ? "default" : "secondary"}>
                        {c.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button size="sm" variant="outline" asChild><Link href={`/admin/categories/${c._id}`}>View</Link></Button> <Button size="sm" variant="outline" onClick={() => openEdit(c)}>Edit</Button>
                      <Button size="sm" variant="destructive" onClick={() => setDeleteId(c._id)}>Delete</Button>
                    </TableCell>
                  </TableRow>
                ))}
            {!loading && items.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  কোনো category নেই
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-end gap-2">
        <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</Button>
        <span className="text-sm">Page {page} / {totalPages}</span>
        <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Category" : "Add Category"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Price per kg (৳)</Label>
              <Input type="number" min="0" value={form.pricePerKg} onChange={(e) => setForm({ ...form, pricePerKg: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Accepted examples (কমা দিয়ে আলাদা করো)</Label>
              <Input value={form.examples} onChange={(e) => setForm({ ...form, examples: e.target.value })} placeholder="Bottle, Bag, Container" />
            </div>
            <div className="space-y-1">
              <Label>Image {editing ? "(না দিলে আগেরটাই থাকবে)" : "(বাধ্যতামূলক)"}</Label>
              <Input type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0] || null)} />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
              <Label>Active</Label>
            </div>
            <Button className="w-full" onClick={save} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this category?</AlertDialogTitle>
            <AlertDialogDescription>
              আগে ব্যবহার হয়ে থাকলে category delete না হয়ে deactivate হবে।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={remove}>Confirm</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}