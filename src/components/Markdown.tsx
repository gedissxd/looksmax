import { Fragment, type ReactNode } from "react";

/** Renders **bold** and *italic* inline, without using innerHTML. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

type Block = { kind: "p"; lines: string[] } | { kind: "ol" | "ul"; items: string[] };

/**
 * A deliberately small Markdown renderer for coach replies: paragraphs, numbered
 * and bulleted lists, headings (shown as bold lines) and bold/italic text.
 */
export function Markdown({ text }: { text: string }) {
  const blocks: Block[] = [];
  for (const rawLine of text.split("\n")) {
    const line = rawLine.trimEnd();
    const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
    const ul = line.match(/^\s*[-*•]\s+(.*)$/);
    const heading = line.match(/^#{1,6}\s+(.*)$/);
    const last = blocks[blocks.length - 1];
    if (ol || ul) {
      const kind = ol ? "ol" : "ul";
      const item = (ol ?? ul)![1];
      if (last && last.kind === kind) last.items.push(item);
      else blocks.push({ kind, items: [item] });
    } else if (!line.trim()) {
      blocks.push({ kind: "p", lines: [] });
    } else {
      const content = heading ? `**${heading[1].replace(/\*\*/g, "")}**` : line;
      if (last && last.kind === "p") last.lines.push(content);
      else blocks.push({ kind: "p", lines: [content] });
    }
  }

  return (
    <div className="space-y-3">
      {blocks.map((b, i) => {
        if (b.kind === "p") {
          if (!b.lines.length) return null;
          return (
            <p key={i}>
              {b.lines.map((l, j) => (
                <Fragment key={j}>
                  {j > 0 && <br />}
                  {inline(l)}
                </Fragment>
              ))}
            </p>
          );
        }
        const List = b.kind;
        return (
          <List key={i} className={`space-y-1.5 pl-5 ${b.kind === "ol" ? "list-decimal" : "list-disc"}`}>
            {b.items.map((item, j) => (
              <li key={j} className="pl-1">
                {inline(item)}
              </li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
