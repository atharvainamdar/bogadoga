import type { HTMLAttributes } from "react";

export type BogaDogaSealProps = HTMLAttributes<HTMLDivElement> & {
  compact?: boolean;
};

function classes(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function BogaDogaSeal({ className, compact = false, ...props }: BogaDogaSealProps) {
  return (
    <div
      className={classes(
        "inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100 px-3 py-1.5 text-amber-950",
        className,
      )}
      aria-label="Passed BogaDoga"
      {...props}
    >
      <svg className="h-5 w-5" viewBox="0 0 32 32" role="img" aria-hidden="true">
        <circle cx="16" cy="16" r="14" fill="currentColor" opacity="0.16" />
        <path
          d="M16 4.8l3.1 6.3 7 1-5.1 4.9 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5.1-4.9 7-1L16 4.8z"
          fill="currentColor"
        />
        <path d="M11.8 16.2l2.6 2.6 5.9-6.2" fill="none" stroke="#fff7ed" strokeLinecap="round" strokeWidth="2.2" />
      </svg>
      {!compact && <span className="text-sm font-semibold">Passed BogaDoga</span>}
    </div>
  );
}
