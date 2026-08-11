// api.js — thin wrapper around fetch so pages don't repeat
// error-handling / JSON-parsing boilerplate.

const BASE = "/api/quotes";

async function handle(res) {
  const isJson = res.headers.get("content-type")?.includes("application/json");
  const body = isJson ? await res.json() : null;
  if (!res.ok) {
    const message =
      body?.errors?.join(" ") || body?.error || `Request failed (${res.status})`;
    const err = new Error(message);
    err.fieldErrors = body?.errors || null;
    throw err;
  }
  return body;
}

export const api = {
  list: () => fetch(BASE).then(handle),
  get: (id) => fetch(`${BASE}/${id}`).then(handle),
  create: (data) =>
    fetch(BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handle),
  update: (id, data) =>
    fetch(`${BASE}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handle),
  remove: (id) =>
    fetch(`${BASE}/${id}`, { method: "DELETE" }).then((res) => {
      if (!res.ok) throw new Error(`Delete failed (${res.status})`);
    }),
};
