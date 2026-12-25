"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { useI18n } from "@/lib/i18n/client";
import { buildStoreQuery, type StoreQueryState } from "@/lib/store";
import { cn } from "@/lib/utils";

function getPageNumbers(current: number, total: number): Array<number | "ellipsis"> {
  const pages = new Set<number>([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const result: Array<number | "ellipsis"> = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push("ellipsis");
    result.push(page);
  });
  return result;
}

export default function StorePagination({
  basePath,
  currentPage,
  totalPages,
  queryState,
}: {
  basePath: string;
  currentPage: number;
  totalPages: number;
  queryState: StoreQueryState;
}) {
  const { t, href, formatNumber } = useI18n();
  if (totalPages <= 1) return null;

  const hrefFor = (page: number) =>
    `${href(basePath)}${buildStoreQuery(queryState, { page: String(page) })}`;

  const linkClass =
    "inline-flex h-10 min-w-10 items-center justify-center rounded-xl border border-line-subtle bg-card px-3 text-sm font-medium text-card-foreground transition-colors hover:border-line";

  return (
    <nav aria-label={t("paginationLabel")} className="page-container flex flex-wrap items-center justify-center gap-2 pb-12">
      {currentPage > 1 ? (
        <Link href={hrefFor(currentPage - 1)} className={linkClass} aria-label={t("paginationPrevious")}>
          <ChevronLeft size={16} aria-hidden="true" className="rtl:hidden" />
          <ChevronRight size={16} aria-hidden="true" className="hidden rtl:block" />
        </Link>
      ) : (
        <span aria-disabled="true" className={cn(linkClass, "pointer-events-none opacity-40")}>
          <ChevronLeft size={16} aria-hidden="true" className="rtl:hidden" />
          <ChevronRight size={16} aria-hidden="true" className="hidden rtl:block" />
        </span>
      )}

      {getPageNumbers(currentPage, totalPages).map((page, index) =>
        page === "ellipsis" ? (
          <span key={`ellipsis-${index}`} className="px-1 text-ink-secondary">
            …
          </span>
        ) : (
          <Link
            key={page}
            href={hrefFor(page)}
            aria-current={page === currentPage ? "page" : undefined}
            className={cn(
              linkClass,
              page === currentPage && "border-action bg-action text-action-foreground hover:bg-action",
            )}
          >
            {formatNumber(page)}
          </Link>
        ),
      )}

      {currentPage < totalPages ? (
        <Link href={hrefFor(currentPage + 1)} className={linkClass} aria-label={t("paginationNext")}>
          <ChevronRight size={16} aria-hidden="true" className="rtl:hidden" />
          <ChevronLeft size={16} aria-hidden="true" className="hidden rtl:block" />
        </Link>
      ) : (
        <span aria-disabled="true" className={cn(linkClass, "pointer-events-none opacity-40")}>
          <ChevronRight size={16} aria-hidden="true" className="rtl:hidden" />
          <ChevronLeft size={16} aria-hidden="true" className="hidden rtl:block" />
        </span>
      )}
    </nav>
  );
}
