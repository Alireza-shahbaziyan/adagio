import Image from "next/image";
import {
  Coins,
  Headset,
  SealCheck,
  Truck,
} from "@phosphor-icons/react/dist/ssr";

import type { HomeAssets } from "@/lib/home-assets";
import type { Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";

export default function HomeTrustBar({
  locale,
  icons,
}: {
  locale: Locale;
  icons: HomeAssets["trustIcons"];
}) {
  const { t } = getTranslator(locale);

  const items = [
    {
      title: t("whTrustQuality"),
      image: icons.quality,
      fallback: <SealCheck size={22} weight="fill" aria-hidden="true" />,
    },
    {
      title: t("whTrustWholesale"),
      image: icons.wholesale,
      fallback: <Coins size={22} weight="fill" aria-hidden="true" />,
    },
    {
      title: t("whTrustShipping"),
      image: icons.shipping,
      fallback: <Truck size={22} weight="fill" aria-hidden="true" />,
    },
    {
      title: t("whTrustSupport"),
      image: icons.support,
      fallback: <Headset size={22} weight="fill" aria-hidden="true" />,
    },
  ];

  return (
    <section className="bg-surface text-foreground">
      <ul className="page-container grid grid-cols-1 gap-y-5 py-7 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-0 lg:py-8">
        {items.map((item) => (
          <li
            key={item.title}
            className="flex items-center gap-3.5 lg:border-s lg:border-border lg:px-6 lg:first:border-s-0 lg:first:ps-0 lg:last:pe-0"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-surface-elevated text-accent">
              {item.image ? (
                <Image
                  src={item.image}
                  alt=""
                  width={44}
                  height={44}
                  sizes="44px"
                  className="h-10 w-10 object-contain"
                />
              ) : (
                item.fallback
              )}
            </span>
            <span className="min-w-0 text-sm font-bold leading-6 md:text-[15px]">
              {item.title}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
