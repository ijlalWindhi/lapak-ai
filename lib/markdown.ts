export type MarkdownInlineSegment =
  | {
      type: "text" | "strong" | "emphasis" | "code";
      text: string;
    }
  | {
      type: "link";
      text: string;
      href: string;
    };

export type MarkdownBlock =
  | {
      type: "paragraph";
      text: string;
    }
  | {
      type: "heading";
      level: 1 | 2 | 3 | 4;
      text: string;
    }
  | {
      type: "unordered-list";
      items: string[];
    }
  | {
      type: "ordered-list";
      items: string[];
    };

const inlineMarkers = [
  { marker: "**", type: "strong" },
  { marker: "__", type: "strong" },
  { marker: "`", type: "code" },
  { marker: "*", type: "emphasis" },
  { marker: "_", type: "emphasis" },
] as const;

function pushText(segments: MarkdownInlineSegment[], text: string) {
  if (text) segments.push({ type: "text", text });
}

function findLinkEnd(text: string, start: number) {
  const labelEnd = text.indexOf("]", start + 1);
  if (labelEnd < 0 || text[labelEnd + 1] !== "(") return null;

  const hrefEnd = text.indexOf(")", labelEnd + 2);
  if (hrefEnd < 0) return null;

  const label = text.slice(start + 1, labelEnd);
  const href = text.slice(labelEnd + 2, hrefEnd);
  if (!label || !href || !/^https?:\/\//i.test(href)) return null;

  return { label, href, end: hrefEnd + 1 };
}

function findNextMarker(text: string, start: number) {
  let next:
    | {
        index: number;
        marker: (typeof inlineMarkers)[number]["marker"];
        type: Exclude<MarkdownInlineSegment["type"], "text" | "link">;
      }
    | null = null;

  for (const { marker, type } of inlineMarkers) {
    const index = text.indexOf(marker, start);
    if (index < 0) continue;
    if (!next || index < next.index || (index === next.index && marker.length > next.marker.length)) {
      next = { index, marker, type };
    }
  }

  return next;
}

export function parseMarkdownInline(text: string): MarkdownInlineSegment[] {
  const segments: MarkdownInlineSegment[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    const linkStart = text.indexOf("[", cursor);
    const marker = findNextMarker(text, cursor);
    const nextIndex =
      marker && (linkStart < 0 || marker.index < linkStart) ? marker.index : linkStart;

    if (nextIndex < 0) {
      pushText(segments, text.slice(cursor));
      break;
    }

    pushText(segments, text.slice(cursor, nextIndex));

    if (nextIndex === linkStart) {
      const link = findLinkEnd(text, linkStart);
      if (link) {
        segments.push({ type: "link", text: link.label, href: link.href });
        cursor = link.end;
        continue;
      }

      pushText(segments, text[nextIndex]);
      cursor = nextIndex + 1;
      continue;
    }

    if (!marker) break;

    const contentStart = marker.index + marker.marker.length;
    const contentEnd = text.indexOf(marker.marker, contentStart);
    if (contentEnd < 0 || contentEnd === contentStart) {
      pushText(segments, text.slice(marker.index, contentStart));
      cursor = contentStart;
      continue;
    }

    segments.push({
      type: marker.type,
      text: text.slice(contentStart, contentEnd),
    });
    cursor = contentEnd + marker.marker.length;
  }

  return segments;
}

export function parseMarkdownBlocks(text: string): MarkdownBlock[] {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let paragraph: string[] = [];
  let list:
    | {
        type: "unordered-list" | "ordered-list";
        items: string[];
      }
    | null = null;

  function flushParagraph() {
    if (paragraph.length === 0) return;
    blocks.push({ type: "paragraph", text: paragraph.join("\n") });
    paragraph = [];
  }

  function flushList() {
    if (!list) return;
    blocks.push(list);
    list = null;
  }

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    const heading = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      blocks.push({
        type: "heading",
        level: heading[1].length as 1 | 2 | 3 | 4,
        text: heading[2].trim(),
      });
      continue;
    }

    const unordered = trimmed.match(/^[-*+]\s+(.+)$/);
    const ordered = trimmed.match(/^\d+[.)]\s+(.+)$/);

    if (unordered || ordered) {
      flushParagraph();
      const type = unordered ? "unordered-list" : "ordered-list";
      const item = (unordered?.[1] ?? ordered?.[1] ?? "").trim();

      if (!list || list.type !== type) {
        flushList();
        list = { type, items: [] };
      }

      list.items.push(item);
      continue;
    }

    flushList();
    paragraph.push(trimmed);
  }

  flushParagraph();
  flushList();

  return blocks;
}
