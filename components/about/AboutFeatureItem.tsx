import type { LucideIcon } from "lucide-react";

/**
 * A shopping-experience feature row: icon at the inline start with the title
 * and description beside it. Content arrives translated as props.
 */
export default function AboutFeatureItem({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <li className="flex items-start gap-4 px-5 py-6 md:px-8">
      <span
        aria-hidden="true"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-action-hover text-action-hover-foreground"
      >
        <Icon size={20} strokeWidth={1.8} />
      </span>
      <div className="min-w-0">
        <h3 className="text-base font-bold text-ink">{title}</h3>
        <p className="mt-1.5 text-sm leading-7 text-ink-secondary">{description}</p>
      </div>
    </li>
  );
}
