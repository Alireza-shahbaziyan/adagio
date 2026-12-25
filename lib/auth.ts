const PHONE_STORAGE_KEY = "jolfa_phone_number";
const LEGACY_PHONE_STORAGE_KEY = "adagio_phone_number";

export const IRAN_PHONE_PATTERN = /^09\d{9}$/;

export function savePhoneNumber(phone: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PHONE_STORAGE_KEY, phone);
  } catch {
    // Storage can be unavailable; login still works without the convenience value.
  }
}

export function getSavedPhoneNumber(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return (
      window.localStorage.getItem(PHONE_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_PHONE_STORAGE_KEY)
    );
  } catch {
    return null;
  }
}
