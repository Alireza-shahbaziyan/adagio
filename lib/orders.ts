/** Converts the opaque backend order-item `options` value to a short readable string. */
export function formatOrderItemOptions(options: unknown): string {
  if (options === null || options === undefined) return "";

  if (typeof options === "string") return options.trim();
  if (typeof options === "number" || typeof options === "boolean") {
    return String(options);
  }

  if (Array.isArray(options)) {
    return options
      .map((item) => formatOrderItemOptions(item))
      .filter(Boolean)
      .join(" / ");
  }

  if (typeof options === "object") {
    return Object.values(options as Record<string, unknown>)
      .map((item) => formatOrderItemOptions(item))
      .filter(Boolean)
      .join(" / ");
  }

  return "";
}

export function getAddressRegionName(
  value: number | { id: number; name?: string } | null | undefined,
): string {
  if (value && typeof value === "object" && typeof value.name === "string") {
    return value.name;
  }
  return "";
}
