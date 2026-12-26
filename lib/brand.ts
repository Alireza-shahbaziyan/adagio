export const BRAND = {
  nameEn: "Jolfa Coffee",
  nameFa: "جلفا کافی",
  domain: "https://jolfa-coffee.com",
  instagramUrl: "https://www.instagram.com/jolfa_coffee",
  instagramHandle: "@jolfa_coffee",
  logoPath: "/jolfa-coffe/logo/jolfa-blue-avatar-non-bg.png",
  heroImagePath: "/jolfa-coffe/Images-coffee-beans/CB-1.jpg",
  factoryImagePath: "/jolfa-coffe/Factory/factory-1.webp",
  roasteryImagePath: "/jolfa-coffe/Factory/factory-2.webp",
} as const;

/** Converts a brand hex color to an alpha-composited CSS color. */
export function withBrandAlpha(hex: string, alpha: number): string {
  const normalized = hex.replace("#", "").trim();
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((character) => `${character}${character}`)
          .join("")
      : normalized.slice(0, 6);
  const value = Number.parseInt(full, 16);
  if (!Number.isFinite(value)) return hex;

  const red = (value >> 16) & 255;
  const green = (value >> 8) & 255;
  const blue = value & 255;
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export const BRAND_PALETTE = {
  navy: "#111522",
  /** Primary brand accent. */
  orange: "#C44900",
  orangeHover: "#A63E00",
  orangeActive: "#843200",
  orangeLight: "#F08A4F",
  orangeLightHover: "#F7A06C",
  platinum: "#C7CAD2",
  obsidian: "#0B0D14",
  navySurface: "#151927",
  elevated: "#242938",
  white: "#FFFFFF",
  coolGray: "#F3F4F6",
  mutedGray: "#777985",
} as const;

/** Approved Persian About Us story. Do not edit or translate without approval. */
export const ABOUT_STORY_FA =
  "«جلفا کافی جایی است که عطر قهوه تازه‌دم با حس آرامش یک فضای صمیمی در هم می‌آمیزد. ما تلاش کرده‌ایم قهوه هایمان هم برای لحظات تنهایی با یک فنجان اسپرسو مناسب باشد و هم برای جمع‌های دوستانه و گفتگوهای طولانی.»";

/** Approved business statistics. Values are fixed; labels are localized in dictionaries. */
export const BRAND_STATS = {
  dailyCustomers: "120+",
  satisfaction: "97%",
  experience: "5+",
} as const;
