import type { ReactNode } from "react";

export default function SectionHeader({
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <header className="mb-8 md:mb-10">
      <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight text-ink md:text-4xl">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-secondary md:text-base">{description}</p>
    </header>
  );
}
