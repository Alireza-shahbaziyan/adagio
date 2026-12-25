
"use client";

import { usePathname, useRouter } from "next/navigation";
import { Check, ChevronDown, Languages } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { LOCALES, LOCALE_CONFIG, isLocale } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/client";
import { switchLocalePath } from "@/lib/i18n/routing";
import { cn } from "@/lib/utils";

export default function LanguageSwitcher({
  className,
}: {
  className?: string;
}) {
  const { locale, t } = useI18n();
  const pathname = usePathname() || "/";
  const router = useRouter();

  function handleChange(next: string) {
    if (!isLocale(next) || next === locale) return;

    const query =
      typeof window !== "undefined"
        ? window.location.search.replace(/^\?/, "")
        : "";

    router.push(switchLocalePath(next, pathname, query));
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("language")}
        className={cn(
          "group inline-flex h-10 shrink-0 items-center justify-center gap-2",
          "rounded-full border border-line-subtle bg-card px-3",
          "text-xs font-semibold text-ink transition-colors",
          "hover:border-line hover:bg-surface-hover",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
          "data-[state=open]:border-line",
          className,
        )}
      >
        <Languages className="size-4 text-ink-secondary" />

        <span>{LOCALE_CONFIG[locale].nativeLabel}</span>

        <ChevronDown
          className="size-3.5 text-ink-secondary transition-transform duration-200 group-data-[state=open]:rotate-180"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="min-w-[160px] rounded-xl border border-line-subtle bg-card p-1.5 shadow-elevated"
      >
        {LOCALES.map((code) => {
          const isActive = code === locale;

          return (
            <DropdownMenuItem
              key={code}
              onClick={() => handleChange(code)}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-3",
                "rounded-lg px-3 py-2.5 text-xs font-medium",
                "text-ink outline-none transition-colors",
                "focus:bg-surface-hover",
                isActive && "bg-accent/10 text-accent",
              )}
            >
              <span>{LOCALE_CONFIG[code].nativeLabel}</span>

              {isActive && <Check className="size-4" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
