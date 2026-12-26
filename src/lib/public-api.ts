export async function getActiveCategories() {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/categories?active=true&limit=50`,
      { cache: "no-store" }
    );
    const json = await res.json();
    return (json.data ?? []) as any[];
  } catch {
    return [];
  }
}