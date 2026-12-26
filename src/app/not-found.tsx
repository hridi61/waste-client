import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center p-4 text-center">
      <div className="space-y-3">
        <h1 className="text-6xl font-bold text-green-600">404</h1>
        <p className="text-slate-600">এই পেজটি পাওয়া যায়নি।</p>
        <Button asChild><Link href="/">Back to Home</Link></Button>
      </div>
    </div>
  );
}