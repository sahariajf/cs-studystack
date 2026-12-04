import type { ApiResponse } from "@/lib/api-response";

/**
 * The one way client components call our API routes (replaces the old secureFetch).
 * The login cookie is sent automatically (same site), so no headers are needed.
 * Never throws for HTTP errors: always resolves to { success, data } or { success, error }.
 */
export async function apiFetch<T>(
  url: string,
  options: { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown } = {},
): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(url, {
      method: options.method ?? "GET",
      headers: options.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
    return (await res.json()) as ApiResponse<T>;
  } catch {
    return { success: false, error: "Could not reach the server. Check your connection." };
  }
}
