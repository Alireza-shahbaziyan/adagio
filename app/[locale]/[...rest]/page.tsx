import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/** Catch-all for unknown public paths; renders the localized not-found page. */
export default function UnknownRoutePage() {
  notFound();
}
