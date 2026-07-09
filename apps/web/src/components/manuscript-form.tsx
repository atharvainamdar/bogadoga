import { GENRES } from "@bogadoga/core";
import { uploadManuscript } from "@/actions/books";
import type { PenName } from "@/lib/data";

export function ManuscriptForm({ pens }: { pens: PenName[] }) {
  return (
    <form action={uploadManuscript} className="warm-card grid gap-4 rounded-3xl p-5">
      <label className="grid gap-2 text-sm font-bold">
        Title
        <input name="title" required className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3 font-normal" />
      </label>
      <label className="grid gap-2 text-sm font-bold">
        Genre
        <select name="genre" className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3 font-normal">
          {GENRES.map((genre) => (
            <option key={genre} value={genre}>
              {genre.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-bold">
        Pen name
        <select name="penNameId" className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3 font-normal">
          {pens.map((pen) => (
            <option key={pen.id} value={pen.id}>
              {pen.name}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-bold">
        Short description
        <textarea name="description" rows={3} className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3 font-normal" />
      </label>
      <label className="grid gap-2 text-sm font-bold">
        Paste manuscript
        <textarea
          name="manuscript"
          required
          rows={16}
          placeholder={"# Chapter One\nPaste the book here. Headings can be '# ' or 'Chapter 1'."}
          className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3 font-normal leading-7"
        />
      </label>
      <button className="primary-cta justify-self-start" type="submit" disabled={pens.length === 0}>
        Upload manuscript
      </button>
    </form>
  );
}
