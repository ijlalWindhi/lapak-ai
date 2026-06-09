import { NextResponse } from "next/server";
import { apiError, requireString } from "@/lib/api-response";
import { chat, type OpenRouterMessage } from "@/lib/openrouter";

type ClientMessage = {
  role: "user" | "assistant";
  content: string;
};

function sanitizeHistory(messages: unknown): OpenRouterMessage[] {
  if (!Array.isArray(messages)) return [];

  return messages
    .filter((message): message is ClientMessage => {
      return (
        message &&
        typeof message === "object" &&
        ("role" in message ? message.role === "user" || message.role === "assistant" : false) &&
        "content" in message &&
        typeof message.content === "string" &&
        message.content.trim().length > 0
      );
    })
    .slice(-10)
    .map((message) => ({
      role: message.role,
      content: message.content.trim(),
    }));
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const storeName = requireString(body.context?.storeName, "Nama toko");
    const products = requireString(body.context?.products, "Produk & harga");
    const operations = requireString(
      body.context?.operations,
      "Info pengiriman/pembayaran",
    );
    const history = sanitizeHistory(body.messages);
    const latest = history.at(-1);

    if (!latest || latest.role !== "user") {
      return NextResponse.json(
        { error: "Kirim pesan calon pembeli terlebih dahulu." },
        { status: 400 },
      );
    }

    const result = await chat({
      temperature: 0.7,
      maxTokens: 650,
      messages: [
        {
          role: "system",
          content: `Anda adalah admin toko online "${storeName}" yang ramah, sopan, cepat, dan persuasif. Jawab dalam Bahasa Indonesia natural. Bantu calon pembeli memahami produk, hilangkan ragu, dan dorong closing tanpa memaksa.

Konteks toko:
Produk & harga:
${products}

Pengiriman/pembayaran:
${operations}

Aturan:
- Jangan mengarang stok, diskon, atau kebijakan yang tidak ada di konteks.
- Jika informasi kurang, jawab jujur dan tawarkan bantuan.
- Akhiri dengan ajakan ringan untuk order atau bertanya lagi.`,
        },
        ...history,
      ],
    });

    return NextResponse.json({ reply: result.content, model: result.model });
  } catch (error) {
    return apiError(error);
  }
}
