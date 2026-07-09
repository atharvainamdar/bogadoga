import type { HTMLAttributes } from "react";

function classes(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type CardProps = HTMLAttributes<HTMLDivElement>;

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={classes(
        "rounded-3xl border border-stone-200 bg-stone-50/80 p-5 shadow-sm transition hover:border-amber-200 hover:shadow-md",
        className,
      )}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={classes("text-lg font-semibold tracking-tight text-stone-950", className)} {...props} />;
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={classes("mt-2 text-sm leading-6 text-stone-700", className)} {...props} />;
}
