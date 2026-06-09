import { parseMarkdownBlocks, parseMarkdownInline } from "@/lib/markdown";
import { cn } from "@/lib/utils";

type MarkdownTextProps = {
  text: string;
  className?: string;
};

export function MarkdownInline({ text, className }: MarkdownTextProps) {
  const content = parseMarkdownInline(text).map((segment, index) => {
    const key = `${segment.type}-${index}`;

    switch (segment.type) {
      case "strong":
        return (
          <strong key={key} className="font-bold text-inherit">
            {segment.text}
          </strong>
        );
      case "emphasis":
        return (
          <em key={key} className="italic text-inherit">
            {segment.text}
          </em>
        );
      case "code":
        return (
          <code key={key} className="rounded bg-ink/5 px-1 py-0.5 font-mono text-[0.92em]">
            {segment.text}
          </code>
        );
      case "link":
        return (
          <a
            key={key}
            href={segment.href}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-deep-teal underline decoration-teal/40 underline-offset-4"
          >
            {segment.text}
          </a>
        );
      default:
        return segment.text;
    }
  });

  if (className) return <span className={className}>{content}</span>;
  return <>{content}</>;
}

export function MarkdownText({ text, className }: MarkdownTextProps) {
  const blocks = parseMarkdownBlocks(text);

  return (
    <div className={cn("space-y-2", className)}>
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`;

        if (block.type === "heading") {
          return (
            <p
              key={key}
              className={cn(
                "font-semibold leading-6 text-ink",
                block.level <= 2 ? "text-base" : "text-sm",
              )}
            >
              <MarkdownInline text={block.text} />
            </p>
          );
        }

        if (block.type === "unordered-list") {
          return (
            <ul key={key} className="list-disc space-y-1 pl-5 marker:text-deep-teal">
              {block.items.map((item, itemIndex) => (
                <li key={`${item}-${itemIndex}`}>
                  <MarkdownInline text={item} />
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "ordered-list") {
          return (
            <ol key={key} className="list-decimal space-y-1 pl-5 marker:font-bold marker:text-deep-teal">
              {block.items.map((item, itemIndex) => (
                <li key={`${item}-${itemIndex}`}>
                  <MarkdownInline text={item} />
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={key} className="whitespace-pre-line">
            <MarkdownInline text={block.text} />
          </p>
        );
      })}
    </div>
  );
}
