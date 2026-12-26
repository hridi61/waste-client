import Link from "next/link";
import {
  Truck, BadgeDollarSign, Leaf, ShieldCheck, CreditCard, BarChart3,
  FileText, UserCheck, PackageCheck, Wallet, Recycle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getActiveCategories } from "@/lib/public-api";

const why = [
  { icon: Truck, t: "Doorstep Pickup", d: "আপনার সুবিধামতো সময়ে বাসা থেকেই বর্জ্য সংগ্রহ।" },
  { icon: BadgeDollarSign, t: "Transparent Pricing", d: "প্রতি কেজির দাম আগেই দেখুন, কোনো লুকানো খরচ নেই।" },
  { icon: Leaf, t: "Eco Friendly", d: "সংগৃহীত বর্জ্য বাছাই করে পুনর্ব্যবহারে পাঠানো হয়।" },
  { icon: ShieldCheck, t: "Verified Operators", d: "অ্যাডমিন-অনুমোদিত অপারেটর আপনার বর্জ্য সংগ্রহ করে।" },
  { icon: CreditCard, t: "Secure Payment", d: "Stripe-এর মাধ্যমে নিরাপদ অনলাইন পেমেন্ট।" },
  { icon: BarChart3, t: "Recycling Reports", d: "কতটুকু রিসাইকেল হলো তার হিসাব দেখুন।" },
];

const steps = [
  { icon: FileText, t: "Submit Request", d: "ক্যাটাগরি ও পরিমাণ দিয়ে request পাঠান।" },
  { icon: UserCheck, t: "Admin Approves", d: "অ্যাডমিন অনুমোদন করে operator দেন।" },
  { icon: Truck, t: "Operator Collects", d: "Operator বর্জ্য সংগ্রহ করে ওজন মাপে।" },
  { icon: Wallet, t: "Pay the Fee", d: "চূড়ান্ত ফি অনলাইনে পরিশোধ করুন।" },
  { icon: Recycle, t: "Sort & Recycle", d: "বর্জ্য বাছাই হয়ে রিসাইকেল হয়।" },
];

const facts = [
  "১ টন কাগজ রিসাইকেল করলে প্রায় ১৭টি গাছ বাঁচে।",
  "একটি রিসাইকেল করা অ্যালুমিনিয়াম ক্যান ৯০% শক্তি বাঁচায়।",
  "কাচ বারবার রিসাইকেল করা যায়, গুণমান কমে না।",
  "প্লাস্টিক পচতে শত শত বছর লাগে, তাই আলাদা করে দিন।",
];

const stats = [
  { n: "500+", l: "Pickups Completed" },
  { n: "12 Tons", l: "Waste Recycled" },
  { n: "300+", l: "Happy Customers" },
  { n: "20+", l: "Service Areas" },
];

const faqs = [
  { q: "কোন ধরনের বর্জ্য নেওয়া হয়?", a: "প্লাস্টিক, কাগজ, কাচ, ধাতু, ই-বর্জ্য ও জৈব বর্জ্য। বিস্তারিত Categories পেজে।" },
  { q: "ফি কীভাবে নির্ধারিত হয়?", a: "Operator আসল ওজন মাপার পর ওজন × প্রতি কেজি দামে চূড়ান্ত ফি হিসাব হয়।" },
  { q: "Request cancel করা যায়?", a: "Collection শুরুর আগে (Requested, Approved, Scheduled) cancel করা যায়।" },
  { q: "পেমেন্ট কীভাবে করব?", a: "Collection শেষে Pay Now চেপে Stripe-এ কার্ড দিয়ে পরিশোধ করুন।" },
];

export default async function Home() {
  const categories = await getActiveCategories();

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-green-50 to-emerald-100">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-16 md:grid-cols-2">
          <div className="space-y-5">
            <span className="rounded-full bg-green-200 px-3 py-1 text-xs font-medium text-green-800">
              Smart Waste Collection & Recycling
            </span>
            <h1 className="text-4xl font-bold leading-tight text-slate-900 md:text-5xl">
              বর্জ্য থেকে সম্পদ, <span className="text-green-600">সহজ পিকআপে</span>
            </h1>
            <p className="text-slate-600">
              বাসা বা ব্যবসার বর্জ্য সংগ্রহের request দিন, ট্র্যাক করুন, পেমেন্ট করুন
              এবং দেখুন কতটুকু রিসাইকেল হলো।
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-green-600 hover:bg-green-700">
                <Link href="/dashboard/request-pickup">Request Waste Pickup</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/services">Explore Services</Link>
              </Button>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl bg-green-200 shadow-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=1000&q=70"
              alt="Recycling and waste management"
              className="h-72 w-full object-cover md:h-96"
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="mb-2 text-center text-3xl font-bold">Waste Categories</h2>
        <p className="mb-8 text-center text-slate-600">আমরা যেসব বর্জ্য সংগ্রহ করি</p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div key={c._id} className="flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.image?.url} alt={c.name} className="aspect-[4/3] w-full object-cover" />
              <div className="flex flex-1 flex-col gap-2 p-4">
                <h3 className="text-lg font-semibold">{c.name}</h3>
                <p className="line-clamp-2 flex-1 text-sm text-slate-600">{c.description}</p>
                <Link href="/waste-categories" className="text-sm font-medium text-green-700">Learn More →</Link>
              </div>
            </div>
          ))}
          {categories.length === 0 && (
            <p className="col-span-full text-center text-slate-500">Categories লোড হচ্ছে, কিছুক্ষণ পর আবার দেখুন।</p>
          )}
        </div>
      </section>

      {/* Why */}
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="mb-8 text-center text-3xl font-bold">Why Choose Us?</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {why.map(({ icon: Icon, t, d }) => (
              <div key={t} className="rounded-xl border bg-white p-5">
                <Icon className="mb-3 h-8 w-8 text-green-600" />
                <h3 className="font-semibold">{t}</h3>
                <p className="mt-1 text-sm text-slate-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="mb-8 text-center text-3xl font-bold">How It Works</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map(({ icon: Icon, t, d }, i) => (
            <div key={t} className="rounded-xl border p-5 text-center">
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-green-100 text-green-700">
                <Icon />
              </div>
              <p className="text-xs text-green-700">Step {i + 1}</p>
              <h3 className="font-semibold">{t}</h3>
              <p className="mt-1 text-sm text-slate-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Awareness */}
      <section className="bg-green-700 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="mb-8 text-center text-3xl font-bold">Recycling Awareness</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {facts.map((f) => (
              <div key={f} className="flex gap-3 rounded-xl bg-green-600/60 p-4">
                <PackageCheck className="mt-0.5 h-5 w-5 shrink-0" />
                <p className="text-sm">{f}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="mb-8 text-center text-3xl font-bold">Our Impact</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.l} className="rounded-xl border bg-green-50 p-6 text-center">
              <p className="text-3xl font-bold text-green-700">{s.n}</p>
              <p className="text-sm text-slate-600">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="mb-8 text-center text-3xl font-bold">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="rounded-lg border bg-white p-4">
                <summary className="cursor-pointer font-medium">{f.q}</summary>
                <p className="mt-2 text-sm text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 text-center">
        <h2 className="text-3xl font-bold">আজই শুরু করুন</h2>
        <p className="mt-2 text-slate-600">একটি request দিয়ে পরিবেশ রক্ষায় অংশ নিন।</p>
        <Button asChild size="lg" className="mt-5 bg-green-600 hover:bg-green-700">
          <Link href="/dashboard/request-pickup">Request Waste Pickup</Link>
        </Button>
      </section>
    </div>
  );
}