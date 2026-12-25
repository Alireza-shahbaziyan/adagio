"use client";

import { Moon, Sun } from "lucide-react";

import { useI18n } from "@/lib/i18n/client";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function ThemeToggle({ className }: { className?: string }) {
  const { t } = useI18n();
  const { theme, mounted, toggleTheme } = useTheme();
  const label = mounted
    ? theme === "dark"
      ? t("switchToLight")
      : t("switchToDark")
    : t("theme");

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line-subtle bg-card text-ink transition-colors hover:border-line hover:bg-action-hover hover:text-action-hover-foreground",
        className,
      )}
    >
      <Moon aria-hidden="true" className="size-[18px] dark:hidden" />
      <Sun aria-hidden="true" className="hidden size-[18px] dark:block" />
    </button>
  );
}
