export default function About() {
  const items = [
    { t: "Our Mission", d: "বর্জ্য সংগ্রহ সহজ করা এবং রিসাইক্লিংকে সবার নাগালে আনা।" },
    { t: "Our Vision", d: "একটি পরিচ্ছন্ন, বর্জ্যমুক্ত ও টেকসই বাংলাদেশ।" },
    { t: "Our Values", d: "স্বচ্ছতা, দায়বদ্ধতা ও পরিবেশের প্রতি যত্ন।" },
  ];
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12">
      <div className="text-center">
        <h1 className="text-4xl font-bold">About WasteHub</h1>
        <p className="mt-3 text-slate-600">
          WasteHub একটি স্মার্ট বর্জ্য সংগ্রহ ও রিসাইক্লিং প্ল্যাটফর্ম, যেখানে
          গ্রাহক, অপারেটর ও অ্যাডমিন একসাথে কাজ করে বর্জ্যকে সম্পদে পরিণত করে।
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {items.map((i) => (
          <div key={i.t} className="rounded-xl border bg-green-50 p-6">
            <h3 className="mb-1 font-semibold text-green-700">{i.t}</h3>
            <p className="text-sm text-slate-600">{i.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}