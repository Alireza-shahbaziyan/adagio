import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";

import { cn } from "@/lib/utils";
import { getLocaleConfig, type Locale } from "@/lib/i18n/config";
import { localizedPath } from "@/lib/i18n/routing";
import { getTranslator } from "@/lib/i18n/server";

const FACTORY_IMAGE = "/jolfa-coffe/Factory/factory-2.webp";
const BEANS_IMAGE = "/jolfa-coffe/Images-coffee-beans/CB-2.webp";

export default function HomeHero({ locale }: { locale: Locale }) {
  const { t } = getTranslator(locale);
  const { direction } = getLocaleConfig(locale);
  const href = (path: string) => localizedPath(locale, path);
  const isRtl = direction === "rtl";

  return (
    <section
      dir={direction}
      className="home-hero relative isolate overflow-hidden text-foreground"
    >
      <div className="home-hero-layout">
        <div className="home-hero-content">
          <p
            className={cn(
              "home-rise text-[13px] font-semibold leading-5 text-accent md:text-sm",
              !isRtl && "uppercase tracking-[0.18em]",
            )}
          >
            {t("whHeroEyebrow")}
          </p>

          <h1
            className={cn(
              "home-rise home-rise-1 mt-4 font-display text-[2.25rem] font-bold leading-[1.18] text-foreground sm:text-[2.65rem] md:text-[2.4rem] lg:text-[3.25rem] xl:text-[3.5rem]",
              !isRtl && "tracking-[-0.02em]",
            )}
          >
            {t("whHeroTitle")}
          </h1>

          <p className="home-rise home-rise-2 mt-4 max-w-[30rem] text-[15px] leading-7 text-ink-secondary xl:text-base xl:leading-8">
            {t("whHeroDescription")}
          </p>

          <div className="home-rise home-rise-3 mt-7 flex flex-wrap items-center gap-4 sm:gap-[18px] md:gap-3.5 lg:gap-4 xl:gap-[18px]">
            <Link
              href={href("/products")}
              className="btn-primary min-h-12 gap-2 px-4 text-sm sm:px-5 md:min-h-11 md:px-3.5 md:text-[13px] lg:min-h-12 lg:px-4 lg:text-sm xl:px-6"
            >
              {t("whHeroShop")}
              <ArrowRightIcon
                size={17}
                weight="bold"
                aria-hidden="true"
                className="rtl:rotate-180"
              />
            </Link>
            <Link
              href={href("/categories")}
              className="btn-secondary min-h-12 border-border-strong bg-transparent px-4 text-sm text-foreground hover:border-accent hover:bg-surface-hover hover:text-accent sm:px-5 md:min-h-11 md:px-3.5 md:text-[13px] lg:min-h-12 lg:px-4 lg:text-sm xl:px-6"
            >
              {t("whHeroBrowse")}
            </Link>
          </div>
        </div>

        <div className="home-hero-factory">
          <Image
            src={FACTORY_IMAGE}
            alt={t("whHeroImageAlt")}
            fill
            priority
            sizes="(min-width: 1280px) 63vw, (min-width: 768px) 55vw, 100vw"
            className="object-cover object-[50%_64%]"
          />
        </div>
      </div>

      <div aria-hidden="true" className="home-hero-beans">
        <Image
          src={BEANS_IMAGE}
          alt=""
          width={1536}
          height={1024}
          priority
          sizes="(min-width: 768px) 36rem, 88vw"
          className="h-auto w-full select-none"
        />
      </div>
    </section>
  );
}
