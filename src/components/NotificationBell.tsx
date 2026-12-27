"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { apiFetch } from "@/lib/api";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function NotificationBell() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [unread, setUnread] = useState(0);

  const load = useCallback(async () => {
    try {
      const r = await apiFetch("/notifications");
      setItems(r.data);
      setUnread(r.unread);
    } catch {}
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [load]);

  const open = async (n: any) => {
    if (!n.isRead) {
      await apiFetch(`/notifications/${n._id}/read`, { method: "PATCH" }).catch(() => {});
      load();
    }
    if (n.link) router.push(n.link);
  };

  const readAll = async () => {
    await apiFetch("/notifications/read-all", { method: "PATCH" }).catch(() => {});
    load();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="relative rounded-full p-2 outline-none hover:bg-green-100" aria-label="notifications">
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] text-white">
            {unread}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-96 w-80 overflow-y-auto">
        <div className="flex items-center justify-between px-2 py-1.5">
          <DropdownMenuLabel className="p-0">Notifications</DropdownMenuLabel>
          {unread > 0 && (
            <button onClick={readAll} className="text-xs text-green-700 underline">Mark all read</button>
          )}
        </div>
        <DropdownMenuSeparator />
        {items.length === 0 && <p className="p-3 text-sm text-muted-foreground">কোনো notification নেই</p>}
        {items.map((n) => (
          <DropdownMenuItem key={n._id} onClick={() => open(n)}
            className={`flex flex-col items-start gap-0.5 ${n.isRead ? "" : "bg-green-50"}`}>
            <span className="text-sm font-medium">{n.title}</span>
            <span className="text-xs text-muted-foreground">{n.message}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}