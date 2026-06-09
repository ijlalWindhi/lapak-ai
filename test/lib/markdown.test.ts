import { describe, expect, it } from "vitest";
import { parseMarkdownBlocks, parseMarkdownInline } from "@/lib/markdown";

describe("markdown parsing", () => {
  it("parses bold markers without keeping literal delimiters", () => {
    expect(parseMarkdownInline("Produk **laris** hari ini")).toEqual([
      { type: "text", text: "Produk " },
      { type: "strong", text: "laris" },
      { type: "text", text: " hari ini" },
    ]);
  });

  it("parses simple bullet lists", () => {
    expect(parseMarkdownBlocks("- **Cepat** dibuat\n- Aman dikirim")).toEqual([
      {
        type: "unordered-list",
        items: ["**Cepat** dibuat", "Aman dikirim"],
      },
    ]);
  });
});
