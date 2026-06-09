import { NextResponse } from "next/server";
import { apiError, requireString } from "@/lib/api-response";
import { parseJsonObject } from "@/lib/json";
import { chat, DEFAULT_VISION_MODEL, visionModelFallbacks } from "@/lib/openrouter";

type ListingOutput = {
  title: string;
  description: string;
  category: string;
  tips: string[];
};

function toDataUrl(image: string, mimeType: string) {
  if (image.startsWith("data:")) return image;
  return `data:${mimeType};base64,${image}`;
}

function normalizeListing(value: ListingOutput): ListingOutput {
  return {
    title: typeof value.title === "string" ? value.title.trim() : "",
    description: typeof value.description === "string" ? value.description.trim() : "",
    category: typeof value.category === "string" ? value.category.trim() : "",
    tips: Array.isArray(value.tips)
      ? value.tips.map(String).map((tip) => tip.trim()).filter(Boolean).slice(0, 5)
      : [],
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const imageBase64 = requireString(body.imageBase64, "Foto produk");
    const mimeType =
      typeof body.mimeType === "string" && body.mimeType.trim()
        ? body.mimeType.trim()
        : "image/jpeg";
    const imageUrl = toDataUrl(imageBase64, mimeType);

    const result = await chat({
      model: process.env.OPENROUTER_VISION_MODEL || DEFAULT_VISION_MODEL,
      fallbacks: visionModelFallbacks(),
      json: true,
      temperature: 0.62,
      maxTokens: 950,
      messages: [
        {
          role: "system",
          content:
            "Anda Lapak.AI, analis foto produk dan penulis listing marketplace untuk UMKM Indonesia. Analisis hanya dari foto yang diberikan. Balas HANYA JSON valid tanpa markdown.",
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analisis foto produk ini lalu buat listing marketplace Bahasa Indonesia.

Format JSON wajib:
{
  "title": "judul listing menarik dan jelas",
  "description": "deskripsi jualan yang menjelaskan produk dari foto tanpa mengarang klaim",
  "category": "perkiraan kategori marketplace",
  "tips": ["5 tips konkret agar foto lebih menjual"]
}`,
            },
            {
              type: "image_url",
              image_url: {
                url: imageUrl,
              },
            },
          ],
        },
      ],
    });

    let output: ListingOutput;
    try {
      output = normalizeListing(parseJsonObject<ListingOutput>(result.content));
    } catch {
      return NextResponse.json(
        { error: "AI belum mengembalikan JSON listing yang valid. Coba lagi ya." },
        { status: 502 },
      );
    }

    if (!output.title || !output.description || !output.category || output.tips.length < 1) {
      return NextResponse.json(
        { error: "AI belum mengembalikan listing yang lengkap. Coba foto lain ya." },
        { status: 502 },
      );
    }

    return NextResponse.json({ ...output, model: result.model });
  } catch (error) {
    return apiError(error);
  }
}
