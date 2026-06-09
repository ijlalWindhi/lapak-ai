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
});
