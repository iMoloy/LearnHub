const API_URL = process.env.API_URL ?? "http://localhost:4000";

type FetchOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  token?: string;
  tags?: string[];
  revalidate?: number;
};

async function apiFetch<T>(
  path: string,
  { body, token, tags, revalidate = 60, method = "GET", ...rest }: FetchOptions = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const isGet = method === "GET";
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...(isGet
      ? { next: tags ? { tags, revalidate } : { revalidate } }
      : { cache: "no-store" as const }),
  });

  const text = await res.text();
  let json: Record<string, unknown> = {};
  if (text) {
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }
      throw new Error("Invalid JSON response from server");
    }
  }

  if (!res.ok) {
    const message =
      typeof json.message === "string"
        ? json.message
        : `Request failed: ${res.status}`;
    throw new Error(message);
  }

  return json as T;
}

export const api = {
  get: <T>(path: string, opts?: Omit<FetchOptions, "body" | "method">) =>
    apiFetch<T>(path, { method: "GET", ...opts }),

  post: <T>(path: string, body: unknown, opts?: Omit<FetchOptions, "body" | "method">) =>
    apiFetch<T>(path, { method: "POST", body, ...opts }),

  put: <T>(path: string, body: unknown, opts?: Omit<FetchOptions, "body" | "method">) =>
    apiFetch<T>(path, { method: "PUT", body, ...opts }),

  patch: <T>(path: string, body: unknown, opts?: Omit<FetchOptions, "body" | "method">) =>
    apiFetch<T>(path, { method: "PATCH", body, ...opts }),

  delete: <T>(path: string, opts?: Omit<FetchOptions, "body" | "method">) =>
    apiFetch<T>(path, { method: "DELETE", ...opts }),
};
