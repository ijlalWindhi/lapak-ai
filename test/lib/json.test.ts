import { describe, expect, it } from "vitest";
import { parseJsonObject } from "@/lib/json";

describe("parseJsonObject", () => {
  it("parses a JSON object wrapped in a markdown fence", () => {
    const result = parseJsonObject<{ title: string }>(
      "```json\n{\"title\":\"Lapak.AI\"}\n```",
    );

    expect(result.title).toBe("Lapak.AI");
  });

  it("extracts the first complete JSON object from surrounding text", () => {
    const result = parseJsonObject<{ captions: string[] }>(
      "Siap ya {\"captions\":[\"Caption 1\"]} semoga membantu.",
    );

    expect(result.captions).toEqual(["Caption 1"]);
  });

  it("throws when there is no valid JSON object", () => {
    expect(() => parseJsonObject("bukan json")).toThrow();
  });
});
