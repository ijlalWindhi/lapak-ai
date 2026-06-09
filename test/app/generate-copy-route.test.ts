import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/generate/copy/route";

const copyPayload = {
  productName: "Sambal Bawang Bu Rini",
  category: "Makanan rumahan",
  strengths: "Pedas gurih, dibuat harian, pakai cabai segar, tanpa pengawet.",
  tone: "Persuasif",
  platform: "Instagram",
};

function copyRequest(payload = copyPayload) {
  return new Request("http://localhost/api/generate/copy", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

describe("POST /api/generate/copy", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("tries the fallback model when the primary returns incomplete JSON", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-key");
    vi.stubEnv("OPENROUTER_TEXT_MODEL", "model-json-rusak");
    vi.stubEnv("OPENROUTER_TEXT_FALLBACKS", "model-json-valid");

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content:
                    "{\"captions\":[],\"description\":\"\",\"hashtags\":[]}",
                },
              },
            ],
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    captions: ["Pedasnya pas, gurihnya bikin nambah nasi."],
                    description:
                      "Sambal bawang rumahan yang dibuat harian dari cabai segar.",
                    hashtags: ["#sambalbawang", "#makananrumahan"],
                  }),
                },
              },
            ],
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        ),
      );

    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(copyRequest());
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.model).toBe("model-json-valid");
    expect(data.captions).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
