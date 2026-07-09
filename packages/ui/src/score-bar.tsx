import type { HTMLAttributes } from "react";

export type ScoreBarProps = HTMLAttributes<HTMLDivElement> & {
  label: string;
  value: number;
};

function classes(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function ScoreBar({ className, label, value, ...props }: ScoreBarProps) {
  const score = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div className={classes("space-y-2", className)} {...props}>
      <div className="flex items-center justify-between gap-4 text-sm">
        <span className="font-medium text-stone-800">{label}</span>
        <span className="tabular-nums text-stone-600">{score}/100</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-stone-200" aria-hidden="true">
        <div className="h-full rounded-full bg-amber-600 transition-all" style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}
