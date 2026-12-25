import fa from "./fa";
import en from "./en";
import ar from "./ar";
import ru from "./ru";
import homeFa, { type HomeMessageKey } from "./home/fa";
import homeEn from "./home/en";
import homeAr from "./home/ar";
import homeRu from "./home/ru";
import type { Locale } from "../config";

export type BaseMessageKey = keyof typeof fa;
export type MessageKey = BaseMessageKey | HomeMessageKey;
export type Messages = Record<BaseMessageKey, string> & Record<HomeMessageKey, string>;

const catalogs: Record<Locale, Messages> = {
  fa: { ...fa, ...homeFa },
  en: { ...en, ...homeEn },
  ar: { ...ar, ...homeAr },
  ru: { ...ru, ...homeRu },
};

export function getMessages(locale: Locale): Messages {
  return catalogs[locale];
}
