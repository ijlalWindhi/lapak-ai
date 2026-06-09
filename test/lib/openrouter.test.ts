import { afterEach, describe, expect, it, vi } from "vitest";
import { chat } from "@/lib/openrouter";

describe("chat", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("tries the fallback model when the primary model is unavailable", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-key");
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { message: "model not found" } }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ choices: [{ message: { content: "Balasan fallback" } }] }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        ),
      );

    vi.stubGlobal("fetch", fetchMock);

    await expect(
      chat({
        model: "model-tidak-ada",
        fallbacks: ["model-fallback"],
        messages: [{ role: "user", content: "Halo" }],
      }),
    ).resolves.toEqual({ content: "Balasan fallback", model: "model-fallback" });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(JSON.parse(fetchMock.mock.calls[1][1].body as string).model).toBe(
      "model-fallback",
    );
  });

  it("returns a friendly rate-limit error after all models hit quota", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-key");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(JSON.stringify({ error: { message: "rate limit" } }), {
            status: 429,
            headers: { "Content-Type": "application/json" },
          }),
        ),
      ),
    );

    await expect(
      chat({
        model: "model-penuh",
        fallbacks: ["fallback-penuh"],
        messages: [{ role: "user", content: "Halo" }],
      }),
    ).rejects.toThrow("Kuota gratis sedang penuh");
  });

  it("tries the fallback model when a successful response fails validation", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-key");
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ choices: [{ message: { content: "{\"captions\":[]}" } }] }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [{ message: { content: "{\"captions\":[\"Caption siap\"]}" } }],
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        ),
      );

    vi.stubGlobal("fetch", fetchMock);

    await expect(
      chat({
        model: "model-json-rusak",
        fallbacks: ["model-json-valid"],
        messages: [{ role: "user", content: "Halo" }],
        validateContent: (content) => {
          const parsed = JSON.parse(content) as { captions?: unknown[] };
          if (!Array.isArray(parsed.captions) || parsed.captions.length === 0) {
            throw new Error("Konten JSON belum lengkap.");
          }
        },
      }),
    ).resolves.toEqual({ content: "{\"captions\":[\"Caption siap\"]}", model: "model-json-valid" });

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("validates the retry response after JSON mode is unsupported", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-key");
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { message: "response_format unsupported" } }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ choices: [{ message: { content: "{\"captions\":[]}" } }] }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [{ message: { content: "{\"captions\":[\"Caption fallback\"]}" } }],
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        ),
      );

    vi.stubGlobal("fetch", fetchMock);

    await expect(
      chat({
        model: "model-tanpa-json-mode",
        fallbacks: ["model-json-valid"],
        json: true,
        messages: [{ role: "user", content: "Halo" }],
        validateContent: (content) => {
          const parsed = JSON.parse(content) as { captions?: unknown[] };
          if (!Array.isArray(parsed.captions) || parsed.captions.length === 0) {
            throw new Error("Konten JSON belum lengkap.");
          }
        },
      }),
    ).resolves.toEqual({
      content: "{\"captions\":[\"Caption fallback\"]}",
      model: "model-json-valid",
    });

    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("tries the fallback model when a provider request is aborted", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-key");
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new DOMException("The operation was aborted.", "AbortError"))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ choices: [{ message: { content: "Balasan setelah timeout" } }] }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        ),
      );

    vi.stubGlobal("fetch", fetchMock);

    await expect(
      chat({
        model: "model-timeout",
        fallbacks: ["model-cepat"],
        messages: [{ role: "user", content: "Halo" }],
      }),
    ).resolves.toEqual({ content: "Balasan setelah timeout", model: "model-cepat" });

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
