import type { LucideIcon } from "lucide-react";

/**
 * A core-values card: icon, title and description on the card surface.
 * Content arrives translated as props.
 */
export default function AboutValueCard({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <li className="rounded-2xl border border-line-subtle bg-card p-6 text-card-foreground md:p-7">
      <span
        aria-hidden="true"
        className="flex h-11 w-11 items-center justify-center rounded-xl bg-action-hover text-action-hover-foreground"
      >
        <Icon size={20} strokeWidth={1.8} />
      </span>
      <h3 className="mt-5 text-base font-bold text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-7 text-ink-secondary">{description}</p>
    </li>
  );
}
