"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { useI18n } from "@/lib/i18n/client";

/** Approved Jolfa Coffee brand navy (spec: BrandColorPalette.navy). */
const BRAND_NAVY = "#08063A";
const LOGO_SRC = "/jolfa-coffe/logo/jolfa-blue-avatar-non-bg.png";

/**
 * Global loading overlay: the Jolfa logo centered inside a continuously
 * rotating navy ring on a blurred, semi-transparent backdrop. Motion is
 * minimal (fade + rotation) and fully disabled for `prefers-reduced-motion`.
 */
export default function LoadingOverlay({ visible }: { visible: boolean }) {
  const { t } = useI18n();
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="global-loading-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="fixed inset-0 z-[2500] flex items-center justify-center bg-background/60 backdrop-blur-sm"
        >
          <div className="relative flex h-24 w-24 items-center justify-center">
            <motion.span
              aria-hidden="true"
              data-motion={reduceMotion ? "reduced" : "animated"}
              className="absolute inset-0 rounded-full"
              style={{
                border: `3px solid color-mix(in srgb, ${BRAND_NAVY} 16%, transparent)`,
                borderTopColor: BRAND_NAVY,
              }}
              animate={reduceMotion ? undefined : { rotate: 360 }}
              transition={
                reduceMotion
                  ? undefined
                  : { duration: 1, repeat: Infinity, ease: "linear" }
              }
            />
            <Image
              src={LOGO_SRC}
              alt=""
              width={56}
              height={56}
              priority
              className="h-14 w-14 object-contain"
            />
            <span className="sr-only">{t("loading")}</span>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
