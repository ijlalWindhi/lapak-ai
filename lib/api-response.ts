import { NextResponse } from "next/server";
import { OpenRouterError } from "@/lib/openrouter";

export function apiError(error: unknown) {
  if (error instanceof OpenRouterError) {
    const message =
      error.code === "rate_limit"
        ? "Kuota gratis sedang penuh, coba lagi sebentar ya."
        : error.message;

    return NextResponse.json(
      {
        error: message,
        model: error.model,
      },
      { status: error.status ?? 500 },
    );
  }

  return NextResponse.json(
    {
      error: "Lapak.AI sedang tidak bisa memproses permintaan. Coba lagi sebentar ya.",
    },
    { status: 500 },
  );
}

export function requireString(value: unknown, label: string) {
  if (typeof value !== "string" || !value.trim()) {
    throw new OpenRouterError(`${label} wajib diisi.`, {
      status: 400,
      code: "api_error",
    });
  }

  return value.trim();
}
