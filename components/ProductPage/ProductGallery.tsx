"use client";

import { useState } from "react";
import Image from "next/image";

import { useI18n } from "@/lib/i18n/client";
import type { ProductImage } from "@/types/products";

export default function ProductGallery({
  images,
  productTitle,
}: {
  images: ProductImage[];
  productTitle: string;
}) {
  const { t } = useI18n();
  const usableImages = images.filter((image): image is ProductImage & { image: string } => Boolean(image.image));
  const [activeImageId, setActiveImageId] = useState<number | null>(usableImages[0]?.id ?? null);
  const [isZooming, setIsZooming] = useState(false);
  const [zoom, setZoom] = useState({ x: 50, y: 50 });

  const activeImage = usableImages.find((image) => image.id === activeImageId) ?? usableImages[0];

  function handleZoomMove(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setZoom({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        onMouseMove={handleZoomMove}
        onMouseEnter={() => setIsZooming(true)}
        onMouseLeave={() => setIsZooming(false)}
        className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-line-subtle bg-card"
      >
        {activeImage ? (
          <Image
            src={activeImage.image}
            alt={activeImage.alt_text || activeImage.caption || productTitle || t("productImageFallbackAlt")}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
            style={{
              transform: isZooming ? "scale(1.6)" : "scale(1)",
              transformOrigin: `${zoom.x}% ${zoom.y}%`,
              transition: isZooming ? "transform 0.1s ease-out" : "transform 0.35s ease",
            }}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,var(--line-subtle),transparent_65%)] px-6 text-center text-sm text-ink-secondary">
            {t("productImageFallbackAlt")}
          </div>
        )}
      </div>

      {usableImages.length > 1 ? (
        <div className="flex gap-1 overflow-x-auto pb-1">
          {usableImages.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setActiveImageId(image.id)}
              aria-label={t("productGalleryThumbAria", { index: index + 1 })}
              aria-pressed={activeImageId === image.id}
              className={`relative h-[84px] w-[70px] shrink-0 overflow-hidden rounded-xl border-2 bg-card transition-colors ${
                activeImageId === image.id ? "border-action" : "border-transparent hover:border-line"
              }`}
            >
              <Image
                src={image.image}
                alt={image.alt_text || image.caption || t("productGalleryImageAlt", { title: productTitle, index: index + 1 })}
                fill
                sizes="70px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
