import { supabase } from "./supabase";

const BASE = import.meta.env.VITE_API_URL || "/api";

async function req(path, opts = {}) {
  // Get Supabase JWT token (not localStorage bwl_token)
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token || null;

  const res = await fetch(`${BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opts.headers,
    },
    ...opts,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

export const api = {
  get:  (p)    => req(p),
  post: (p, b) => req(p, { method: "POST",   body: JSON.stringify(b) }),
  put:  (p, b) => req(p, { method: "PUT",    body: JSON.stringify(b) }),
  del:  (p)    => req(p, { method: "DELETE" }),
};
