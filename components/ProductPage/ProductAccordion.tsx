"use client";

import type { Dispatch, SetStateAction } from "react";
import { ChevronDown } from "lucide-react";

export default function ProductAccordion({
  sections,
  openKey,
  setOpenKey,
}: {
  sections: { key: string; title: string; content: string }[];
  openKey: string | null;
  setOpenKey: Dispatch<SetStateAction<string | null>>;
}) {
  if (sections.length === 0) return null;

  return (
    <div className="mt-7 border-t border-line-subtle">
      {sections.map((section) => {
        const isOpen = openKey === section.key;
        return (
          <div key={section.key} className="border-b border-line-subtle">
            <button
              type="button"
              onClick={() => setOpenKey(isOpen ? null : section.key)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between py-4 text-start text-sm font-bold text-ink"
            >
              {section.title}
              <ChevronDown
                size={17}
                aria-hidden="true"
                className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            <div
              className="grid transition-[grid-template-rows] duration-300 ease-in-out"
              style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
            >
              <div className="overflow-hidden">
                <p className="whitespace-pre-line pb-5 text-sm leading-8 text-ink-secondary">
                  {section.content}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
