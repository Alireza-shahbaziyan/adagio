"use client";

import Link from "next/link";

import { useI18n } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n/messages";
import { cn } from "@/lib/utils";

export default function MobileNavLink({
  link,
  icon: Icon,
  labelKey,
  value = null,
  className,
}: {
  link: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  labelKey: MessageKey;
  value?: string | null;
  className?: string;
}) {
  const { t, href } = useI18n();

  return (
    <Link
      href={href(link)}
      aria-label={t(labelKey)}
      className={cn(
        "relative flex h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-ink-secondary transition-colors hover:bg-action-hover hover:text-action-hover-foreground",
        className,
      )}
    >
      <Icon size={19} aria-hidden="true" />
      <span className="text-[10px] font-medium leading-none">{t(labelKey)}</span>
      {value && (
        <span
          aria-hidden="true"
          className="absolute end-1 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-action px-1 text-[9px] font-bold text-action-foreground"
        >
          {value}
        </span>
      )}
    </Link>
  );
}
