import type { HTMLAttributes } from "react";

type BadgeTone = "seal" | "verified" | "status";

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
};

const toneClasses: Record<BadgeTone, string> = {
  seal: "border-amber-300 bg-amber-100 text-amber-900",
  verified: "border-emerald-200 bg-emerald-50 text-emerald-800",
  status: "border-stone-200 bg-stone-100 text-stone-700",
};

function classes(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function Badge({ className, tone = "status", ...props }: BadgeProps) {
  return (
    <span
      className={classes(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
