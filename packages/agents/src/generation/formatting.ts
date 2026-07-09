import type { BookContext } from "./context";

export interface FormatResult {
  kind: "epub" | "print_pdf" | "large_print" | "dyslexia_friendly";
  /** Self-contained HTML artifact (Rights Vault serves it; real EPUB pipeline slots in later). */
  html: string;
}

/**
 * Formatting produces clean, self-contained HTML artifacts with print CSS.
 * A binary EPUB/PDF pipeline is a drop-in replacement behind the same interface.
 */
export function formatBook(
  ctx: BookContext,
  chapters: Array<{ title: string; content: string }>,
  kind: FormatResult["kind"],
): FormatResult {
  const fontSize = kind === "large_print" ? "1.4rem" : "1.05rem";
  const fontFamily =
    kind === "dyslexia_friendly"
      ? "'Comic Sans MS', 'OpenDyslexic', Verdana, sans-serif"
      : "Georgia, 'Times New Roman', serif";
  const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const body = chapters
    .map(
      (ch, i) => `
  <section class="chapter" id="ch-${i}">
    <h2>${escape(ch.title)}</h2>
    ${ch.content
      .split(/\n\s*\n/)
      .map((p) => `<p>${escape(p.trim())}</p>`)
      .join("\n    ")}
  </section>`,
    )
    .join("\n");
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>${escape(ctx.title)}</title>
<style>
  body { font-family: ${fontFamily}; font-size: ${fontSize}; line-height: 1.7; max-width: 38rem; margin: 0 auto; padding: 2rem 1.25rem; color: #1c1917; }
  h1 { font-size: 2rem; text-align: center; margin: 3rem 0 0.5rem; }
  .byline { text-align: center; color: #78716c; margin-bottom: 4rem; }
  h2 { margin-top: 4rem; page-break-before: always; }
  p { text-indent: 1.5em; margin: 0 0 0.3em; }
  section.chapter p:first-of-type { text-indent: 0; }
  @media print { body { max-width: none; } }
</style>
</head>
<body>
<h1>${escape(ctx.title)}</h1>
<p class="byline">${escape(ctx.penName)} · Validated on BogaDoga</p>
${body}
</body>
</html>`;
  return { kind, html };
}
