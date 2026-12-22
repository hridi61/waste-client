import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Unauthorized() {
  return (
    <div className="min-h-screen grid place-items-center text-center p-4">
      <div className="space-y-3">
        <h1 className="text-4xl font-bold">401 / Unauthorized</h1>
        <p className="text-muted-foreground">এই পেজ দেখার অনুমতি তোমার নেই।</p>
        <Button asChild>
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    </div>
  );
}