import { NextResponse } from "next/server";
import type { ApiResponse } from "@/types/api";
import { AppError } from "@/lib/errors";

export function apiSuccess<T>(data: T, status: number = 200): NextResponse<ApiResponse<T>> {
  return NextResponse.json({ success: true, data }, { status });
}

export function apiError(message: string, status: number = 500): NextResponse<ApiResponse> {
  return NextResponse.json({ success: false, error: message }, { status });
}

export function handleApiError(error: unknown): NextResponse<ApiResponse> {
  if (error instanceof AppError) {
    return apiError(error.message, error.statusCode);
  }
  const message = error instanceof Error ? error.message : "An unexpected error occurred";
  return apiError(message, 500);
}
