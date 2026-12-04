import { NextResponse } from "next/server";

/** The one response shape every API route returns: { success, data } or { success, error }. */
export type ApiResponse<T> = { success: true; data: T } | { success: false; error: string };

export function ok<T>(data: T, status = 200) {
  return NextResponse.json<ApiResponse<T>>({ success: true, data }, { status });
}

export function fail(error: string, status = 400) {
  return NextResponse.json<ApiResponse<never>>({ success: false, error }, { status });
}
