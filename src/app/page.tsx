import Link from "next/link";
import Navbar from "@/components/Navbar";
export const dynamic = "force-dynamic";

async function getCategories() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories?active=true&limit=12`, {
            cache: "no-store",
    });
    return (await res.json()).data ?? [];
  } catch {
    return [];
  }
}

const why = [
  ["Doorstep Pickup", "ঘর বা অফিস থেকেই waste সংগ্রহ।"],
  ["Transparent Pricing", "প্রতি কেজির দাম আগেই দেখা যায়।"],
  ["Secure Payment", "Stripe দিয়ে নিরাপদ payment।"],
];
const steps = ["Request", "Approve", "Collect", "Pay", "Recycle"];
const faq = [
  ["Fee কীভাবে ঠিক হয়?", "সংগ্রহের সময় মাপা ওজন × প্রতি কেজির দাম।"],
  ["Request cancel করা যায়?", "Waste সংগ্রহের আগে পর্যন্ত করা যায়।"],
];

export default async function Home() {
  const categories = await getCategories();

  return (
    <div>
      <Navbar />
      <main className="mx-auto max-w-6xl space-y-16 p-4">
        <section className="rounded-2xl bg-green-50 px-6 py-16 text-center">
          <h1 className="text-4xl font-bold text-green-800">Smart Waste Collection & Recycling</h1>
          <p className="mx-auto mt-3 max-w-xl text-gray-600">Pickup request দাও, status দেখো, আর পরিবেশ বাঁচাও।</p>
          <Link href="/dashboard/request-pickup" className="mt-6 inline-block rounded-md bg-green-600 px-5 py-2 text-white">
            Request Pickup
          </Link>
        </section>

        <section id="categories">
          <h2 className="mb-4 text-2xl font-bold">Waste Categories</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c: any) => (
              <div key={c._id} className="overflow-hidden rounded-xl border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image?.url} alt={c.name} className="h-40 w-full object-cover" />
                <div className="p-4">
                  <h3 className="font-semibold">{c.name}</h3>
                  <p className="text-sm text-gray-600">{c.description}</p>
                  <p className="mt-2 text-sm font-medium text-green-700">৳{c.pricePerKg} / kg</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-bold">Why Choose Us</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {why.map(([t, d]) => (
              <div key={t} className="rounded-xl border p-4">
                <h3 className="font-semibold">{t}</h3>
                <p className="text-sm text-gray-600">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="how">
          <h2 className="mb-4 text-2xl font-bold">How It Works</h2>
          <div className="grid gap-3 sm:grid-cols-5">
            {steps.map((s, i) => (
              <div key={s} className="rounded-xl bg-green-50 p-4 text-center">
                <p className="text-2xl font-bold text-green-700">{i + 1}</p>
                <p>{s}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border p-6">
          <h2 className="mb-2 text-2xl font-bold">Recycling Awareness</h2>
          <p className="text-gray-600">Plastic, কাগজ আর কাচ আলাদা রাখো। খাবার লেগে থাকা জিনিস ধুয়ে দাও। Battery ও e-waste সাধারণ ময়লায় ফেলবে না।</p>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-bold">FAQ</h2>
          {faq.map(([q, a]) => (
            <details key={q} className="mb-2 rounded-lg border p-3">
              <summary className="cursor-pointer font-medium">{q}</summary>
              <p className="pt-2 text-sm text-gray-600">{a}</p>
            </details>
          ))}
        </section>
      </main>

      <footer className="mt-16 bg-green-900 p-8 text-sm text-green-50">
        <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-3">
          <div>
            <p className="text-lg font-bold">WasteHub</p>
            <p>Smart Waste Collection & Recycling Platform</p>
          </div>
          <div>
            <p className="font-semibold">Contact</p>
            <p>support@wastehub.com</p>
            <p>Dhaka, Bangladesh</p>
          </div>
          <div className="flex gap-4">
            <a href="https://facebook.com">Facebook</a>
            <a href="https://linkedin.com">LinkedIn</a>
            <a href="https://x.com" aria-label="X">𝕏</a>
          </div>
        </div>
        <p className="mt-6 text-center">© 2026 WasteHub. All rights reserved.</p>
      </footer>
    </div>
  );
}