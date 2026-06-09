export const DEFAULT_TEXT_MODEL = "meta-llama/llama-3.3-70b-instruct:free";
export const DEFAULT_VISION_MODEL = "nvidia/nemotron-nano-12b-v2-vl:free";
export const DEFAULT_TEXT_FALLBACKS =
  "openai/gpt-oss-20b:free,qwen/qwen3-next-80b-a3b-instruct:free,openrouter/free";
export const DEFAULT_VISION_FALLBACKS =
  "nvidia/nemotron-nano-12b-v2-vl:free,google/gemma-4-31b-it:free,openrouter/free";

type TextContent = {
  type: "text";
  text: string;
};

type ImageContent = {
  type: "image_url";
  image_url: {
    url: string;
  };
};

export type OpenRouterMessage = {
  role: "system" | "user" | "assistant";
  content: string | Array<TextContent | ImageContent>;
};

type ChatOptions = {
  model?: string;
  messages: OpenRouterMessage[];
  json?: boolean;
  fallbacks?: string[];
  temperature?: number;
  maxTokens?: number;
};

export type ChatResult = {
  content: string;
  model: string;
};

export class OpenRouterError extends Error {
  status?: number;
  model?: string;
  code?: "missing_key" | "rate_limit" | "bad_response" | "api_error";
  details?: unknown;

  constructor(
    message: string,
    options: {
      status?: number;
      model?: string;
      code?: OpenRouterError["code"];
      details?: unknown;
    } = {},
  ) {
    super(message);
    this.name = "OpenRouterError";
    this.status = options.status;
    this.model = options.model;
    this.code = options.code;
    this.details = options.details;
  }
}

function splitModels(value?: string) {
  return (value ?? "")
    .split(",")
    .map((model) => model.trim())
    .filter(Boolean);
}

function uniqueModels(models: string[]) {
  return Array.from(new Set(models.filter(Boolean)));
}

export function textModelFallbacks() {
  return uniqueModels([
    ...splitModels(process.env.OPENROUTER_TEXT_FALLBACKS),
    ...splitModels(DEFAULT_TEXT_FALLBACKS),
  ]);
}

export function visionModelFallbacks() {
  return uniqueModels([
    ...splitModels(process.env.OPENROUTER_VISION_FALLBACKS),
    ...splitModels(DEFAULT_VISION_FALLBACKS),
    ...textModelFallbacks(),
  ]);
}

function getReferer() {
  if (process.env.OPENROUTER_HTTP_REFERER) return process.env.OPENROUTER_HTTP_REFERER;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

async function readOpenRouterError(response: Response) {
  try {
    const payload = await response.json();
    return payload?.error?.message ?? payload?.message ?? JSON.stringify(payload);
  } catch {
    return await response.text();
  }
}

function responseFormatMayBeUnsupported(message: string) {
  return /response_format|json_object|structured|schema/i.test(message);
}

async function callModel({
  model,
  messages,
  json,
  temperature,
  maxTokens,
}: Required<Pick<ChatOptions, "model" | "messages">> &
  Pick<ChatOptions, "json" | "temperature" | "maxTokens">): Promise<ChatResult> {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new OpenRouterError(
      "OPENROUTER_API_KEY belum diisi. Tambahkan key OpenRouter di .env.local.",
      { code: "missing_key", status: 401, model },
    );
  }

  const body: Record<string, unknown> = {
    model,
    messages,
    temperature: temperature ?? 0.7,
    max_tokens: maxTokens ?? 900,
  };

  if (json) {
    body.response_format = { type: "json_object" };
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": getReferer(),
      "X-Title": "Lapak.AI",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const message = await readOpenRouterError(response);
    throw new OpenRouterError(message || "OpenRouter gagal memproses permintaan.", {
      status: response.status,
      model,
      code: response.status === 429 ? "rate_limit" : "api_error",
      details: message,
    });
  }

  const payload = await response.json();
  const content = payload?.choices?.[0]?.message?.content;
  const arrayText = Array.isArray(content)
    ? content
        .map((part) =>
          part && typeof part === "object" && "text" in part ? String(part.text) : "",
        )
        .filter(Boolean)
        .join("\n")
    : "";

  if (typeof content === "string" && content.trim()) {
    return { content: content.trim(), model };
  }

  if (arrayText.trim()) {
    return { content: arrayText.trim(), model };
  }

  throw new OpenRouterError("OpenRouter mengembalikan respons kosong.", {
    status: 502,
    model,
    code: "bad_response",
    details: payload,
  });
}

export async function chat(options: ChatOptions): Promise<ChatResult> {
  const primaryModel =
    options.model?.trim() || process.env.OPENROUTER_TEXT_MODEL || DEFAULT_TEXT_MODEL;
  const models = uniqueModels([
    primaryModel,
    ...(options.fallbacks ?? textModelFallbacks()),
  ]);

  const failures: string[] = [];

  for (const model of models) {
    try {
      return await callModel({ ...options, model });
    } catch (error) {
      if (!(error instanceof OpenRouterError)) throw error;

      if (
        options.json &&
        error.status === 400 &&
        responseFormatMayBeUnsupported(error.message)
      ) {
        try {
          return await callModel({ ...options, model, json: false });
        } catch (retryError) {
          if (!(retryError instanceof OpenRouterError)) throw retryError;
          failures.push(`${model}: ${retryError.message}`);
          continue;
        }
      }

      if (
        error.status === 400 ||
        error.status === 404 ||
        error.status === 429 ||
        error.status === 502 ||
        error.code === "bad_response"
      ) {
        failures.push(`${model}: ${error.message}`);
        continue;
      }

      throw error;
    }
  }

  const hitRateLimit = failures.some((failure) => /429|rate limit|quota/i.test(failure));
  if (hitRateLimit) {
    throw new OpenRouterError("Kuota gratis sedang penuh, coba lagi sebentar ya.", {
      status: 429,
      code: "rate_limit",
      details: failures,
    });
  }

  throw new OpenRouterError(
    "Model OpenRouter yang dipilih belum tersedia. Coba ganti model di .env.local.",
    {
      status: 502,
      code: "api_error",
      details: failures,
    },
  );
}
