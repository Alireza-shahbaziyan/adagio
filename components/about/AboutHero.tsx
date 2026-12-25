import Image from "next/image";

import { BRAND } from "@/lib/brand";

/**
 * About page hero: the localized page heading, subtitle and introduction
 * next to the brand visual. All text arrives translated as props.
 */
export default function AboutHero({
  title,
  subtitle,
  description,
  imageAlt,
}: {
  title: string;
  subtitle: string;
  description: string;
  imageAlt: string;
}) {
  return (
    <section aria-labelledby="about-hero-title" className="border-b border-line-subtle">
      <div className="page-container grid items-center gap-10 py-12 md:py-20 lg:grid-cols-[1fr_0.85fr] lg:gap-14">
        <div>
          <h1
            id="about-hero-title"
            className="font-display text-4xl font-semibold leading-[1.2] tracking-tight text-ink md:text-6xl"
          >
            {title}
          </h1>
          <p className="mt-5 font-display text-xl leading-relaxed text-ink-secondary md:text-2xl">
            {subtitle}
          </p>
          <p className="mt-6 max-w-2xl text-base leading-8 text-ink-secondary md:text-lg md:leading-9">
            {description}
          </p>
        </div>

        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-line bg-card shadow-elevated">
          <Image
            src={BRAND.heroImagePath}
            alt={imageAlt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
