import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen grid place-items-center text-center p-4">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold">WasteHub</h1>
        <p className="text-muted-foreground">Smart Waste Collection & Recycling Platform</p>
        <div className="flex gap-3 justify-center">
          <Button asChild><Link href="/login">Login</Link></Button>
          <Button asChild variant="outline"><Link href="/register">Register</Link></Button>
        </div>
      </div>
    </div>
  );
}