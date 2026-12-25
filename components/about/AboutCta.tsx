import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * Final call to action: a prominent (but quiet) card that sends visitors to
 * the product listing. All text arrives translated as props.
 */
export default function AboutCta({
  title,
  description,
  buttonLabel,
  href,
}: {
  title: string;
  description: string;
  buttonLabel: string;
  href: string;
}) {
  return (
    <section aria-labelledby="about-cta-title" className="py-14 md:py-20">
      <div className="page-container">
        <div className="flex flex-col items-center gap-6 rounded-3xl border border-line-subtle bg-card px-6 py-10 text-center text-card-foreground md:px-12 md:py-14">
          <h2
            id="about-cta-title"
            className="max-w-2xl font-display text-2xl font-semibold leading-[1.3] tracking-tight text-ink md:text-3xl"
          >
            {title}
          </h2>
          <p className="max-w-xl text-base leading-8 text-ink-secondary">{description}</p>
          <Link href={href} className="btn-primary">
            {buttonLabel}
            <ArrowRight size={17} aria-hidden="true" className="rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </section>
  );
}
