import { authClient } from "./auth-client";

export async function apiFetch(path: string, options: RequestInit = {}) {
  const { data } = await authClient.token();
  const isForm = options.body instanceof FormData;

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
    ...options,
    headers: {
      ...(isForm ? {} : { "Content-Type": "application/json" }),
      ...(data?.token ? { Authorization: `Bearer ${data.token}` } : {}),
      ...options.headers,
    },
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || "Request failed");
  return json;
}