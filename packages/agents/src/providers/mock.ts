import { hashString, pick, seededRng } from "../rand";
import type { ImageProvider, TextProvider, VerificationProvider } from "./types";

export const mockTextProvider: TextProvider = {
  name: "mock",
  kind: "mock",
  async generateJson() {
    throw new Error(
      "The mock text provider does not answer free-form prompts. Generators must implement a deterministic template path for kind === 'mock'.",
    );
  },
};

const PALETTES = [
  ["#1c1917", "#f59e0b", "#fef3c7"],
  ["#0c4a6e", "#7dd3fc", "#f0f9ff"],
  ["#3b0764", "#c084fc", "#faf5ff"],
  ["#14532d", "#86efac", "#f0fdf4"],
  ["#7f1d1d", "#fca5a5", "#fef2f2"],
  ["#111827", "#9ca3af", "#f9fafb"],
] as const;

const MOTIFS = ["circle", "diagonal", "arc", "grid"] as const;

/**
 * Deterministic SVG cover generator. Same title+variant → same cover.
 * Returns a data URI so no file storage is needed in local dev.
 */
export const mockImageProvider: ImageProvider = {
  name: "mock",
  kind: "mock",
  async generateCover({ title, penName, genre, variant }) {
    const rng = seededRng(`${title}|${genre}|${variant}`);
    const [bg, accent, light] = pick(rng, PALETTES);
    const motif = pick(rng, MOTIFS);
    const cx = 100 + Math.floor(rng() * 200);
    const cy = 120 + Math.floor(rng() * 160);
    const r = 60 + Math.floor(rng() * 120);

    const motifSvg =
      motif === "circle"
        ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${accent}" opacity="0.85"/>`
        : motif === "diagonal"
          ? `<polygon points="0,600 400,${100 + Math.floor(rng() * 200)} 400,600" fill="${accent}" opacity="0.85"/>`
          : motif === "arc"
            ? `<path d="M 0 ${cy} Q 200 ${cy - r * 1.5} 400 ${cy}" stroke="${accent}" stroke-width="${20 + Math.floor(rng() * 30)}" fill="none" opacity="0.9"/>`
            : `<g opacity="0.5">${Array.from({ length: 5 }, (_, i) => `<line x1="0" y1="${80 + i * 100}" x2="400" y2="${80 + i * 100}" stroke="${accent}" stroke-width="2"/>`).join("")}</g>`;

    const escape = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const titleWords = title.split(" ");
    const lines: string[] = [];
    let line = "";
    for (const w of titleWords) {
      if ((line + " " + w).trim().length > 16) {
        if (line) lines.push(line.trim());
        line = w;
      } else {
        line = `${line} ${w}`;
      }
    }
    if (line.trim()) lines.push(line.trim());
    const titleSvg = lines
      .slice(0, 4)
      .map(
        (l, i) =>
          `<text x="200" y="${340 + i * 44}" text-anchor="middle" font-family="Georgia, serif" font-size="36" font-weight="bold" fill="${light}">${escape(l)}</text>`,
      )
      .join("");

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600"><rect width="400" height="600" fill="${bg}"/>${motifSvg}${titleSvg}<text x="200" y="560" text-anchor="middle" font-family="Georgia, serif" font-size="18" fill="${light}" opacity="0.9">${escape(penName)}</text></svg>`;
    return {
      url: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`,
      prompt: `Deterministic ${motif} cover, palette seeded from "${title}" (variant ${variant})`,
    };
  },
};

export const mockVerificationProvider: VerificationProvider = {
  name: "mock",
  async start({ userId }) {
    const ref = `mockverify_${hashString(userId).toString(16)}`;
    return { ref, url: `/verify/complete?ref=${ref}` };
  },
  async check() {
    return "verified";
  },
};
