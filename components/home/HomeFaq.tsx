"use client";

import { useId, useState } from "react";
import { Minus, Plus } from "@phosphor-icons/react";

import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

export default function HomeFaq() {
  const { t } = useI18n();
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const items = [
    { question: t("whFaqQ1"), answer: t("whFaqA1") },
    { question: t("whFaqQ2"), answer: t("whFaqA2") },
    { question: t("whFaqQ3"), answer: t("whFaqA3") },
    { question: t("whFaqQ4"), answer: t("whFaqA4") },
    { question: t("whFaqQ5"), answer: t("whFaqA5") },
  ];

  return (
    <section id="faq" className="scroll-mt-24 bg-background py-16 md:py-24">
      <div className="page-container">
        <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-14">
          <div>
            <span
              aria-hidden="true"
              className="mb-4 block h-1 w-12 rounded-full bg-accent"
            />
            <h2 className="font-display text-[2rem] font-semibold leading-tight tracking-[-0.01em] text-ink sm:text-4xl md:text-[2.65rem]">
              {t("whFaqTitle")}
            </h2>
          </div>

          <div className="space-y-3">
            {items.map((item, index) => {
              const open = openIndex === index;
              const buttonId = `${baseId}-faq-button-${index}`;
              const panelId = `${baseId}-faq-panel-${index}`;

              return (
                <div
                  key={item.question}
                  className={cn(
                    "overflow-hidden rounded-2xl border bg-card text-card-foreground transition-colors",
                    open ? "border-line" : "border-line-subtle",
                  )}
                >
                  <h3>
                    <button
                      type="button"
                      id={buttonId}
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(open ? null : index)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start text-[15px] font-bold leading-7 text-card-foreground transition-colors hover:text-accent md:px-6 md:py-5 md:text-base"
                    >
                      <span>{item.question}</span>
                      <span
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors",
                          open
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-line-subtle bg-background text-card-foreground",
                        )}
                      >
                        {open ? (
                          <Minus size={16} weight="bold" aria-hidden="true" />
                        ) : (
                          <Plus size={16} weight="bold" aria-hidden="true" />
                        )}
                      </span>
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    hidden={!open}
                    className="px-5 pb-5 text-sm leading-8 text-ink-secondary md:px-6 md:pb-6"
                  >
                    {item.answer}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
