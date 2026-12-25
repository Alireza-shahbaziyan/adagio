import type { Metadata } from "next";
import { Eye, Feather, Heart, LifeBuoy, Search, ShoppingBag } from "lucide-react";

import AboutCta from "@/components/about/AboutCta";
import AboutFeatureItem from "@/components/about/AboutFeatureItem";
import AboutHero from "@/components/about/AboutHero";
import AboutTextSection from "@/components/about/AboutTextSection";
import AboutValueCard from "@/components/about/AboutValueCard";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import Navbar from "@/components/Navbar/Navbar";
import { JsonLd } from "@/components/seo/JsonLd";
import { BRAND } from "@/lib/brand";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { localizedPath } from "@/lib/i18n/routing";
import { createSeoMetadata } from "@/lib/seo/metadata";
import { createAboutPageNodes, createJsonLdGraph } from "@/lib/seo/schema";
import { ABOUT_PATH } from "@/lib/seo/site";

interface PageProps {
  params: Promise<{ locale: string }>;
}

async function resolveLocale(params: PageProps["params"]): Promise<Locale> {
  const { locale } = await params;
  return isLocale(locale) ? locale : "fa";
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { t } = getTranslator(locale);
  return createSeoMetadata({
    title: `${t("aboutTitle")} | ${t("brandName")}`,
    description: t("aboutMetaDescription"),
    path: ABOUT_PATH,
    locale,
    alternatesLocales: ["fa"],
    image: BRAND.factoryImagePath,
    imageAlt: t("aboutImageFactoryAlt"),
    robots: { index: locale === "fa", follow: true },
  });
}

export default async function AboutPage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const { t } = getTranslator(locale);
  const href = (path: string) => localizedPath(locale, path);

  const values = [
    { icon: Eye, title: t("aboutValue1Title"), description: t("aboutValue1Description") },
    { icon: Feather, title: t("aboutValue2Title"), description: t("aboutValue2Description") },
    { icon: Heart, title: t("aboutValue3Title"), description: t("aboutValue3Description") },
  ];

  const features = [
    { icon: Search, title: t("aboutFeature1Title"), description: t("aboutFeature1Description") },
    { icon: ShoppingBag, title: t("aboutFeature2Title"), description: t("aboutFeature2Description") },
    { icon: LifeBuoy, title: t("aboutFeature3Title"), description: t("aboutFeature3Description") },
  ];

  return (
    <>
      <JsonLd id="about-jsonld" data={createJsonLdGraph(createAboutPageNodes(locale))} />
      <Navbar variant="home" />

      <main id="main-content" className="bg-background text-ink">
        <AboutHero
          title={t("aboutHeroTitle")}
          subtitle={t("aboutHeroSubtitle")}
          description={t("aboutHeroDescription")}
          imageAlt={t("aboutImageBeansAlt")}
        />

        <AboutTextSection
          sectionId="about-who-title"
          title={t("aboutWhoTitle")}
          description={t("aboutWhoDescription")}
          image="/jolfa-coffe/Factory/factory-1.webp"

        />

        <AboutTextSection
          sectionId="about-mission-title"
          title={t("aboutMissionTitle")}
          description={t("aboutMissionDescription")}
          tone="band"
          image="/jolfa-coffe/Factory/factory-2.webp"
        />

        <section className="py-14 md:py-20">
          <div className="page-container">
            <ul className="grid gap-5 md:grid-cols-3">
              {values.map((value) => (
                <AboutValueCard
                  key={value.title}
                  icon={value.icon}
                  title={value.title}
                  description={value.description}
                />
              ))}
            </ul>
          </div>
        </section>

        <section className="border-y border-line-subtle bg-card py-14 text-card-foreground md:py-20">
          <div className="page-container">
            <ul className="mx-auto max-w-3xl divide-y divide-line-subtle overflow-hidden rounded-2xl border border-line-subtle bg-background">
              {features.map((feature) => (
                <AboutFeatureItem
                  key={feature.title}
                  icon={feature.icon}
                  title={feature.title}
                  description={feature.description}
                />
              ))}
            </ul>
          </div>
        </section>

        <AboutCta
          title={t("aboutCtaTitle")}
          description={t("aboutCtaDescription")}
          buttonLabel={t("aboutCtaButton")}
          href={href("/products")}
        />
      </main>

      <Footer mobileBottomPad />
      <MobileBottomNav />
    </>
  );
}
