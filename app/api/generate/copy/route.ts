import { NextResponse } from "next/server";
import { apiError, requireString } from "@/lib/api-response";
import { parseJsonObject } from "@/lib/json";
import { chat } from "@/lib/openrouter";

type CopyOutput = {
  captions: string[];
  description: string;
  hashtags: string[];
};

function normalizeCopyOutput(value: CopyOutput): CopyOutput {
  return {
    captions: Array.isArray(value.captions)
      ? value.captions.map(String).filter(Boolean).slice(0, 3)
      : [],
    description: typeof value.description === "string" ? value.description.trim() : "",
    hashtags: Array.isArray(value.hashtags)
      ? value.hashtags
          .map((tag) => String(tag).trim())
          .filter(Boolean)
          .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`))
          .slice(0, 12)
      : [],
  };
}

function parseCopyOutput(content: string) {
  const output = normalizeCopyOutput(parseJsonObject<CopyOutput>(content));

  if (output.captions.length < 1 || !output.description || output.hashtags.length < 1) {
    throw new Error("Format konten belum lengkap.");
  }

  return output;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const productName = requireString(body.productName, "Nama produk");
    const category = requireString(body.category, "Kategori");
    const strengths = requireString(body.strengths, "Fitur/keunggulan");
    const tone = requireString(body.tone, "Tone");
    const platform = requireString(body.platform, "Platform target");

    const result = await chat({
      json: true,
      temperature: 0.82,
      maxTokens: 1000,
      validateContent: (content) => {
        parseCopyOutput(content);
      },
      messages: [
        {
          role: "system",
          content:
            "Anda Lapak.AI, copywriter e-commerce untuk UMKM Indonesia. Buat konten Bahasa Indonesia yang siap dipakai, natural, spesifik, dan tidak berlebihan. Balas HANYA JSON valid tanpa markdown.",
        },
        {
          role: "user",
          content: `Buat materi promosi untuk:
Nama produk: ${productName}
Kategori: ${category}
Fitur/keunggulan: ${strengths}
Tone: ${tone}
Platform target: ${platform}

Format JSON wajib:
{
  "captions": ["3 variasi caption siap posting"],
  "description": "deskripsi produk 2-4 kalimat",
  "hashtags": ["8-12 hashtag relevan"]
}`,
        },
      ],
    });

    let output: CopyOutput;
    try {
      output = parseCopyOutput(result.content);
    } catch {
      return NextResponse.json(
        { error: "AI belum mengembalikan JSON yang valid. Coba lagi ya." },
        { status: 502 },
      );
    }

    return NextResponse.json({ ...output, model: result.model });
  } catch (error) {
    return apiError(error);
  }
}
