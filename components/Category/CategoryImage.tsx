"use client";

import Image from "next/image";

import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function CategoryImage({
  image,
  imageDark,
  alt,
  sizes = "(max-width: 768px) 100vw, 33vw",
  className,
  priority = false,
}: {
  image: string | null | undefined;
  imageDark?: string | null;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
}) {
  const { theme } = useTheme();
  const src = theme === "dark" && imageDark ? imageDark : image || imageDark || null;

  if (!src) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,var(--line-subtle),transparent_60%)]",
          className,
        )}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      className={cn("object-cover", className)}
    />
  );
}
