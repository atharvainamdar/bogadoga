"use client";

import { useMemo, useState } from "react";
import { updateProgress } from "@/actions/community";

export function ReaderClient({
  bookId,
  slug,
  chapters,
}: {
  bookId: string;
  slug: string;
  chapters: Array<{ title: string; content: string }>;
}) {
  const [chapterIndex, setChapterIndex] = useState(0);
  const [fontSize, setFontSize] = useState(18);
  const [theme, setTheme] = useState<"paper" | "sepia" | "dark">("paper");
  const chapter = chapters[chapterIndex] ?? chapters[0];
  const percent = useMemo(() => (chapters.length ? Math.round(((chapterIndex + 1) / chapters.length) * 100) : 0), [chapterIndex, chapters.length]);
  const themeClass = theme === "dark" ? "bg-stone-950 text-stone-100" : theme === "sepia" ? "bg-amber-50 text-stone-900" : "bg-white text-stone-900";
  return (
    <div className={`rounded-3xl p-5 ${themeClass}`}>
      <div className="flex flex-wrap items-center gap-2">
        <select value={chapterIndex} onChange={(event) => setChapterIndex(Number(event.target.value))} className="rounded-full px-3 py-2 text-stone-900">
          {chapters.map((ch, index) => (
            <option key={ch.title} value={index}>
              {index + 1}. {ch.title}
            </option>
          ))}
        </select>
        <button className="secondary-cta bg-white/70 py-2 text-stone-900" onClick={() => setFontSize((size) => Math.max(16, size - 2))}>
          A-
        </button>
        <button className="secondary-cta bg-white/70 py-2 text-stone-900" onClick={() => setFontSize((size) => Math.min(26, size + 2))}>
          A+
        </button>
        <select value={theme} onChange={(event) => setTheme(event.target.value as "paper" | "sepia" | "dark")} className="rounded-full px-3 py-2 text-stone-900">
          <option value="paper">Paper</option>
          <option value="sepia">Sepia</option>
          <option value="dark">Dark</option>
        </select>
      </div>
      <article className="mx-auto mt-8 max-w-2xl leading-8" style={{ fontSize }}>
        <h1 className="mb-6 text-3xl font-bold">{chapter?.title ?? "No chapters yet"}</h1>
        {(chapter?.content ?? "This book has no readable chapters yet.").split(/\n\s*\n/).map((paragraph) => (
          <p key={paragraph.slice(0, 40)} className="mb-5">
            {paragraph}
          </p>
        ))}
      </article>
      <form action={updateProgress} className="mt-8">
        <input type="hidden" name="bookId" value={bookId} />
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="chapterIndex" value={chapterIndex} />
        <input type="hidden" name="percent" value={percent} />
        <button className="primary-cta" type="submit">
          Save {percent}% progress
        </button>
      </form>
    </div>
  );
}
