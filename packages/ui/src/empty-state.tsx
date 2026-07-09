import type { HTMLAttributes, ReactNode } from "react";

export type EmptyStateProps = HTMLAttributes<HTMLDivElement> & {
  title: string;
  body: string;
  cta?: ReactNode;
};

function classes(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function EmptyState({ className, title, body, cta, ...props }: EmptyStateProps) {
  return (
    <div
      className={classes("rounded-3xl border border-dashed border-stone-300 bg-stone-50 p-6 text-center", className)}
      {...props}
    >
      <h2 className="text-lg font-semibold tracking-tight text-stone-950">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-stone-600">{body}</p>
      {cta && <div className="mt-5 flex justify-center">{cta}</div>}
    </div>
  );
}
