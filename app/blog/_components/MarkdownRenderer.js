import Link from "next/link";

/**
 * Convert a heading string into a URL-safe anchor ID.
 */
export function slugifyHeading(text = "") {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Extract level-2 (##) headings for Table of Contents generation.
 */
export function extractHeadings(markdown = "") {
  const headings = [];
  const seen = new Map();
  for (const rawLine of markdown.split("\n")) {
    const line = rawLine.trim();
    if (line.startsWith("## ")) {
      const text = line.replace(/^##\s+/, "").trim();
      let id = slugifyHeading(text) || `section-${headings.length + 1}`;
      const count = seen.get(id) || 0;
      seen.set(id, count + 1);
      if (count > 0) id = `${id}-${count + 1}`;
      headings.push({ id, text });
    }
  }
  return headings;
}

/**
 * Render inline **bold** and [label](url) tokens safely as React JSX without dangerouslySetInnerHTML.
 */
function renderInline(text, keyPrefix = "in") {
  const tokens = [];
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      tokens.push(
        <strong key={`${keyPrefix}-b-${idx++}`}>
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (href.startsWith("/")) {
          tokens.push(
            <Link key={`${keyPrefix}-l-${idx++}`} href={href} className="post-inline-link">
              {label}
            </Link>
          );
        } else {
          tokens.push(
            <a
              key={`${keyPrefix}-a-${idx++}`}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="post-inline-link"
            >
              {label}
            </a>
          );
        }
      } else {
        tokens.push(token);
      }
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

/**
 * Line-by-line Markdown parser supporting headings (##, ###), blockquotes (>),
 * ordered/unordered lists (including nested bullets), and paragraphs.
 */
export default function MarkdownRenderer({ content = "" }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  const headingSeen = new Map();
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // H2 heading
    if (trimmed.startsWith("## ")) {
      const text = trimmed.replace(/^##\s+/, "").trim();
      let id = slugifyHeading(text) || `section-${blocks.length + 1}`;
      const count = headingSeen.get(id) || 0;
      headingSeen.set(id, count + 1);
      if (count > 0) id = `${id}-${count + 1}`;
      blocks.push(
        <h2 key={`h2-${i}`} id={id} className="post-body__h2">
          {renderInline(text, `h2-${i}`)}
        </h2>
      );
      i++;
      continue;
    }

    // H3 heading
    if (trimmed.startsWith("### ")) {
      const text = trimmed.replace(/^###\s+/, "").trim();
      blocks.push(
        <h3 key={`h3-${i}`} className="post-body__h3">
          {renderInline(text, `h3-${i}`)}
        </h3>
      );
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().replace(/^>\s+/, ""));
        i++;
      }
      blocks.push(
        <blockquote key={`bq-${i}`} className="post-body__quote">
          <p>{renderInline(quoteLines.join(" "), `bq-${i}`)}</p>
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (trimmed.startsWith("- ")) {
      const items = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().replace(/^-\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="post-body__list">
          {items.map((item, j) => (
            <li key={j}>{renderInline(item, `ul-${i}-${j}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list (supporting nested "- " sub-items)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        if (/^\d+\.\s+/.test(cur)) {
          items.push({ text: cur.replace(/^\d+\.\s+/, ""), children: [] });
          i++;
        } else if (cur.startsWith("- ") && items.length > 0) {
          items[items.length - 1].children.push(cur.replace(/^-\s+/, ""));
          i++;
        } else {
          break;
        }
      }
      blocks.push(
        <ol key={`ol-${i}`} className="post-body__list post-body__list--ordered">
          {items.map((item, j) => (
            <li key={j}>
              {renderInline(item.text, `ol-${i}-${j}`)}
              {item.children.length > 0 && (
                <ul className="post-body__sublist">
                  {item.children.map((sub, k) => (
                    <li key={k}>{renderInline(sub, `ol-${i}-${j}-${k}`)}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Regular paragraph — gather consecutive text lines
    const paraLines = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (
        !cur ||
        cur.startsWith("## ") ||
        cur.startsWith("### ") ||
        cur.startsWith("> ") ||
        cur.startsWith("- ") ||
        /^\d+\.\s+/.test(cur)
      ) {
        break;
      }
      paraLines.push(cur);
      i++;
    }
    blocks.push(
      <p key={`p-${i}`} className="post-body__p">
        {renderInline(paraLines.join(" "), `p-${i}`)}
      </p>
    );
  }

  return <>{blocks}</>;
}
