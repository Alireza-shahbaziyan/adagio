import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

import { cn } from "@/lib/utils";

export default function HomeSectionHeading({
  title,
  description,
  actionHref,
  actionLabel,
  note,
  centered = false,
}: {
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  note?: ReactNode;
  centered?: boolean;
}) {
  return (
    <div
      className={cn(
        "mb-8 flex flex-col gap-4 md:mb-10",
        centered
          ? "items-center text-center"
          : "sm:flex-row sm:items-end sm:justify-between",
      )}
    >
      <div className={cn("max-w-2xl", centered && "mx-auto")}>
        {note ? (
          <div className={cn("mb-3 flex", centered ? "justify-center" : "justify-start")}>
            {note}
          </div>
        ) : null}
        <h2 className="font-display text-[2rem] font-semibold leading-tight tracking-[-0.01em] text-ink sm:text-4xl md:text-[2.65rem]">
          {title}
        </h2>
        {description ? (
          <p className="mt-3 text-sm leading-7 text-ink-secondary md:text-base md:leading-8">
            {description}
          </p>
        ) : null}
      </div>
      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          className="group inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-line-subtle bg-card px-4 py-2.5 text-sm font-bold text-card-foreground transition-colors hover:border-accent hover:bg-accent hover:text-accent-foreground"
        >
          {actionLabel}
          <ArrowRight
            size={16}
            weight="bold"
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
          />
        </Link>
      ) : null}
    </div>
  );
}

export function HomeStateCard({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="rounded-3xl border border-line-subtle bg-card px-6 py-12 text-center text-card-foreground">
      <p className="text-base font-bold">{title}</p>
      {description ? (
        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-ink-secondary">
          {description}
        </p>
      ) : null}
    </div>
  );
}
