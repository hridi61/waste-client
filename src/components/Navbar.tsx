"use client";
import Link from "next/link";
import { signOut, useSession } from "@/lib/auth-client";

export default function Navbar() {
  const { data, isPending } = useSession();
  const role = (data?.user as any)?.role;
  const dash = role === "admin" ? "/admin/dashboard" : role === "operator" ? "/operator/dashboard" : "/dashboard";

  return (
    <header className="sticky top-0 z-20 border-b bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 p-4">
        <Link href="/" className="text-xl font-bold text-green-700">WasteHub</Link>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <a href="/#categories">Categories</a>
          <a href="/#how">How It Works</a>
          {!isPending && (data ? (
            <>
              <Link href={dash}>Dashboard</Link>
              <button onClick={() => signOut().then(() => location.assign("/"))}>Logout</button>
            </>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register" className="rounded-md bg-green-600 px-3 py-1.5 text-white">Register</Link>
            </>
          ))}
        </div>
      </nav>
    </header>
  );
}