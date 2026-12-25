"use client";

import { useI18n } from "@/lib/i18n/client";

export default function EmptyState() {
  const { t } = useI18n();

  return (
    <div className="rounded-2xl border border-line-subtle bg-card px-6 py-14 text-center text-card-foreground">
      <p className="text-base font-bold">{t("blogEmptyTitle")}</p>
      <p className="mt-2 text-sm text-ink-secondary">{t("blogEmptyDesc")}</p>
    </div>
  );
}
