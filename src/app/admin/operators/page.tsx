"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Operator = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  isActive?: boolean;
};

export default function AdminOperators() {
  const [items, setItems] = useState<Operator[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });

  const [editing, setEditing] = useState<Operator | null>(null);
  const [editForm, setEditForm] = useState({ name: "", phone: "", isActive: true });
  const [saving, setSaving] = useState(false);

  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/operators?page=${page}&limit=8&search=${search}&sort=${sort}`);
      setItems(res.data);
      setTotalPages(res.meta.totalPages || 1);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, sort]);

  useEffect(() => { load(); }, [load]);

  const createOperator = async () => {
    setCreating(true);
    try {
      const res = await fetch("/api/admin/operators", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Failed to create operator");
      toast.success("Operator created");
      setCreateOpen(false);
      setForm({ name: "", email: "", phone: "", password: "" });
      load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setCreating(false);
    }
  };

  const openEdit = (o: Operator) => {
    setEditing(o);
    setEditForm({ name: o.name, phone: o.phone || "", isActive: o.isActive !== false });
  };

  const saveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await apiFetch(`/operators/${editing._id}`, {
        method: "PATCH",
        body: JSON.stringify(editForm),
      });
      toast.success("Operator updated");
      setEditing(null);
      load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (o: Operator) => {
    try {
      await apiFetch(`/operators/${o._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: o.name,
          phone: o.phone || "",
          isActive: o.isActive === false,
        }),
      });
      toast.success(o.isActive === false ? "Activated" : "Deactivated");
      load();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const remove = async () => {
    if (!deleteId) return;
    try {
      const res = await apiFetch(`/operators/${deleteId}`, { method: "DELETE" });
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
        <h1 className="text-2xl font-bold">Operators</h1>
        <Button onClick={() => setCreateOpen(true)}>+ Add Operator</Button>
      </div>

      <select className="rounded-md border bg-background p-2 text-sm" value={sort}
          onChange={(e) => { setPage(1); setSort(e.target.value); }}>
          <option value="newest">Newest first</option>
          <option value="name">Name A-Z</option>
        </select>

      <Input
        placeholder="Search by name or email..."
        value={search}
        onChange={(e) => { setPage(1); setSearch(e.target.value); }}
        className="max-w-sm"
      />

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={5}><Skeleton className="h-8 w-full" /></TableCell>
                  </TableRow>
                ))
              : items.map((o) => (
                  <TableRow key={o._id}>
                    <TableCell className="font-medium">{o.name}</TableCell>
                    <TableCell>{o.email}</TableCell>
                    <TableCell>{o.phone || "-"}</TableCell>
                    <TableCell>
                      <Badge variant={o.isActive === false ? "secondary" : "default"}>
                        {o.isActive === false ? "Inactive" : "Active"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2 whitespace-nowrap">
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/admin/operators/${o._id}`}>View</Link>
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => toggleActive(o)}>
                        {o.isActive === false ? "Activate" : "Deactivate"}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => openEdit(o)}>Edit</Button>
                      <Button size="sm" variant="destructive" onClick={() => setDeleteId(o._id)}>Delete</Button>
                    </TableCell>
                  </TableRow>
                ))}
            {!loading && items.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  কোনো operator নেই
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

      {/* Create dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Operator</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Full name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Phone</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01712345678" />
            </div>
            <div className="space-y-1">
              <Label>Temporary password (৮+ অক্ষর)</Label>
              <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <Button className="w-full" onClick={createOperator} disabled={creating}>
              {creating ? "Creating..." : "Create Operator"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Operator</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Full name</Label>
              <Input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Phone</Label>
              <Input value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={editForm.isActive} onCheckedChange={(v) => setEditForm({ ...editForm, isActive: v })} />
              <Label>Active</Label>
            </div>
            <Button className="w-full" onClick={saveEdit} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this operator?</AlertDialogTitle>
            <AlertDialogDescription>
              Collection record থাকলে operator delete না হয়ে deactivate হবে।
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