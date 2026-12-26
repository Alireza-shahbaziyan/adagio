"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
} from "@phosphor-icons/react/dist/ssr";

import { cn } from "@/lib/utils";
import { getLocaleConfig, type Locale } from "@/lib/i18n/config";
import { localizedPath } from "@/lib/i18n/routing";
import { getTranslator } from "@/lib/i18n/server";

const FACTORY_IMAGE = "/jolfa-coffe/Factory/factory-2.webp";
const COFFEE_BEAN_IMAGE = "/jolfa-coffe/Coffee-Bean.webp";

const COFFEE_BEANS = [
  {
    id: 1,
    position: "top-[5%] end-[12%]",
    size: 76,
    duration: 9,
    delay: 0,
    x: [0, 18, 8, -12, 0],
    y: [0, -22, -38, -15, 0],
  },
  {
    id: 2,
    position: "top-[25%] start-[0%]",
    size: 58,
    duration: 11,
    delay: 1.2,
    x: [0, -16, -28, -10, 0],
    y: [0, -30, -12, 18, 0],
  },
  {
    id: 3,
    position: "top-[48%] end-[0%]",
    size: 68,
    duration: 10,
    delay: 0.7,
    x: [0, 20, 12, -14, 0],
    y: [0, -16, -35, -20, 0],
  },
  {
    id: 4,
    position: "bottom-[8%] start-[12%]",
    size: 52,
    duration: 12,
    delay: 2,
    x: [0, -20, -8, 15, 0],
    y: [0, -25, -40, -18, 0],
  },
  {
    id: 5,
    position: "bottom-[18%] end-[18%]",
    size: 88,
    duration: 13,
    delay: 0.4,
    x: [0, 14, 30, 12, 0],
    y: [0, -18, -32, -12, 0],
  },
  {
    id: 6,
    position: "top-[12%] start-[28%]",
    size: 42,
    duration: 8,
    delay: 1.8,
    x: [0, -12, 8, 18, 0],
    y: [0, -20, -34, -12, 0],
  },
  {
    id: 7,
    position: "bottom-[38%] start-[8%]",
    size: 46,
    duration: 10,
    delay: 2.5,
    x: [0, -18, -8, 12, 0],
    y: [0, -28, -10, 15, 0],
  },
];

export default function HomeHero({ locale }: { locale: Locale }) {
  const { t } = getTranslator(locale);
  const { direction } = getLocaleConfig(locale);

  const isRtl = direction === "rtl";
  const shouldReduceMotion = useReducedMotion();

  const href = (path: string) => localizedPath(locale, path);

  const reveal = (delay = 0) => ({
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 24,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.8,
        delay: shouldReduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  });

  const imageReveal = {
    hidden: {
      opacity: 0,
      scale: shouldReduceMotion ? 1 : 0.94,
    },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: shouldReduceMotion ? 0 : 1.2,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  };

  return (
    <section
      dir={direction}
      className="relative isolate overflow-hidden bg-paper text-ink transition-colors duration-500"
    >
      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-40 start-[-10%] h-[400px] w-[400px] rounded-full bg-brand-orange/[0.07] blur-[120px] dark:bg-brand-orange/[0.10]" />

        <div className="absolute -bottom-40 end-[-10%] h-[400px] w-[400px] rounded-full bg-brand-orange-active/[0.04] blur-[120px] dark:bg-brand-orange/[0.16]" />

        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-surface/40" />
      </div>

      <div className="mx-auto grid min-h-[620px] max-w-[1600px] grid-cols-1 items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 md:min-h-[680px] md:px-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:px-16 lg:py-24 xl:gap-20 xl:px-24">
        {/* Content */}
        <div className="relative z-20 max-w-[600px]">
          {/* Eyebrow */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={reveal(0)}
            className="mb-7 flex items-center gap-3"
          >
            <span className="h-px w-10 bg-accent" />

            <span
              className={cn(
                "text-xs font-semibold text-accent sm:text-sm",
                !isRtl && "uppercase tracking-[0.22em]"
              )}
            >
              {t("whHeroEyebrow")}
            </span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial="hidden"
            animate="visible"
            variants={reveal(0.12)}
            className={cn(
              "font-display text-[3.5rem] font-semibold leading-[1.3] text-ink sm:text-5xl md:text-4xl lg:text-8xl ",
              !isRtl && "leading-[1.12] tracking-[-0.045em]"
            )}
          >
            {t("whHeroTitle")}
          </motion.h1>

          {/* Decorative separator */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.8,
              delay: shouldReduceMotion ? 0 : 0.35,
            }}
            className={cn(
              "mt-7 flex w-fit origin-left items-center gap-2",
              isRtl && "origin-right"
            )}
          >
            <span className="h-[2px] w-12 bg-accent" />
            <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" />
          </motion.div>

          {/* Description */}
          <motion.p
            initial="hidden"
            animate="visible"
            variants={reveal(0.4)}
            className="mt-7 max-w-[460px] text-sm leading-8 text-ink-secondary sm:text-base sm:leading-9"
          >
            {t("whHeroDescription")}
          </motion.p>

          {/* Actions */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={reveal(0.55)}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <Link
              href={href("/products")}
              className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-md bg-action px-6 text-sm font-semibold text-action-foreground shadow-sm transition-all duration-300 hover:bg-action-hover hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:min-h-14 sm:px-8"
            >
              {t("whHeroShop")}

              <ArrowRightIcon
                size={18}
                weight="bold"
                aria-hidden="true"
                className={cn(
                  "transition-transform duration-300 group-hover:translate-x-1",
                  isRtl && "rotate-180 group-hover:-translate-x-1"
                )}
              />
            </Link>

            <Link
              href={href("/categories")}
              className="group inline-flex min-h-12 items-center gap-2 border-b border-line px-2 text-sm font-medium text-ink-secondary transition-colors duration-300 hover:border-accent hover:text-accent sm:min-h-14"
            >
              {t("whHeroBrowse")}

              <ArrowUpRightIcon
                size={17}
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </Link>
          </motion.div>

          {/* Brand signature */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={reveal(0.7)}
            className="mt-14 hidden items-center gap-4 border-t border-line-subtle pt-6 sm:flex"
          >
            <span className="text-[10px] font-semibold tracking-[0.22em] text-ink-secondary">
              JOLFA COFFEE
            </span>

            <span className="h-px w-8 bg-brand-orange" />

            <span className="text-[10px] tracking-[0.16em] text-text-muted">
              SPECIALTY COFFEE EXPERIENCE
            </span>
          </motion.div>
        </div>

        {/* Visual */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={imageReveal}
          className="relative mx-auto aspect-square w-full max-w-[620px]"
        >
          {/* Hexagonal outer frame */}
          <div
            aria-hidden="true"
            className="absolute inset-3 bg-gradient-to-br from-brand-orange-light via-brand-orange to-brand-orange-active shadow-[0_25px_70px_rgba(0,0,0,0.16)]"
            style={{
              clipPath:
                "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
            }}
          />

          {/* Hexagonal image */}
          <div
            className="absolute inset-[7px] overflow-hidden bg-surface"
            style={{
              clipPath:
                "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
            }}
          >
            <Image
              src={FACTORY_IMAGE}
              alt={t("whHeroImageAlt")}
              fill
              priority
              sizes="(min-width: 1280px) 600px, (min-width: 768px) 55vw, 100vw"
              className="object-cover object-[50%_64%]"
            />

            {/* Image overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-brand-obsidian/70 via-transparent to-brand-obsidian/15" />

            <div className="absolute inset-0 bg-brand-orange/[0.04] mix-blend-multiply dark:bg-brand-orange/[0.12]" />

            {/* Floating label */}
            <div className="absolute start-[18%] top-[15%] flex items-center gap-3 rounded-sm border border-white/20 bg-brand-obsidian/65 px-4 py-3 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-orange-light" />

              <span className="text-[10px] font-medium tracking-[0.18em] text-white">
                JOLFA ORIGINAL
              </span>
            </div>

            {/* Image caption */}
            <div className="absolute bottom-[16%] start-[18%]">
              <span className="text-[10px] font-medium tracking-[0.22em] text-white/80">
                THE ART OF COFFEE
              </span>
            </div>
          </div>

          {/* Floating coffee beans */}
          {COFFEE_BEANS.map((bean) => (
            <motion.div
              key={bean.id}
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute z-20 drop-shadow-[0_12px_12px_rgba(0,0,0,0.28)]",
                bean.position
              )}
              style={{
                width: bean.size,
                height: bean.size,
              }}
              animate={
                shouldReduceMotion
                  ? undefined
                  : {
                      x: bean.x,
                      y: bean.y,
                      rotate: [0, 90, 180, 270, 360],
                    }
              }
              transition={{
                duration: bean.duration,
                delay: bean.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Image
                src={COFFEE_BEAN_IMAGE}
                alt=""
                width={160}
                height={160}
                sizes="100px"
                className="h-full w-full select-none object-contain"
              />
            </motion.div>
          ))}

          {/* Decorative orange orbit */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1 -z-10 rounded-full border border-brand-orange/20"
            animate={
              shouldReduceMotion
                ? undefined
                : { rotate: 360 }
            }
            transition={{
              duration: 50,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        </motion.div>
      </div>

      {/* Bottom separator */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-orange/40 to-transparent"
      />
    </section>
  );
}