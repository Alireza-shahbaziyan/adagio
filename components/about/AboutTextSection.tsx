import Image from "next/image";

/**
 * About section with optional image (title + description).
 * All text arrives translated as props, keeping localization out
 * of the presentation layer.
 */
export default function AboutTextSection({
  sectionId,
  title,
  description,
  image,
  tone = "plain",
}: {
  sectionId: string;
  title: string;
  description: string;
  image?: string;
  /** `plain` on the page background, `band` on a contrasting surface. */
  tone?: "plain" | "band";
}) {
  const isBand = tone === "band";

  return (
    <section
      aria-labelledby={sectionId}
      className={
        isBand
          ? "border-y border-line-subtle bg-card py-14 text-card-foreground md:py-20"
          : "py-14 md:py-20"
      }
    >
      <div
        className={`page-container ${
          image
            ? "grid grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12"
            : ""
        }`}
      >
        <div>
          <h2
            id={sectionId}
            className="max-w-3xl font-display text-3xl font-semibold leading-[1.3] tracking-tight text-ink md:text-4xl"
          >
            {title}
          </h2>

          <p className="mt-5 max-w-3xl text-base leading-8 text-ink-secondary md:text-lg md:leading-9">
            {description}
          </p>
        </div>

        {image && (
          <div className="w-full overflow-hidden rounded-xl relative h-72 ">
            <Image
              src={image}
              alt={title}
           fill
              className="h-full  w-full object-cover"
              loading="lazy"
            />
          </div>
        )}
      </div>
    </section>
  );
}