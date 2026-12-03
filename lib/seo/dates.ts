/**
 * Date normalization for SEO output.
 *
 * The backend sometimes serializes Jalali (Persian calendar) datetimes such as
 * `1405-05-17T11:11:11+03:25:44`, which is not ISO 8601 and cannot be parsed by
 * `Date`. Every date that reaches metadata, JSON-LD or the sitemap must pass
 * through this module.
 */

const DAY_MS = 86_400_000;
const IRAN_OFFSET_MINUTES = 210; // UTC+03:30 (Iran has no DST since 2022)

const persianDateFormatter = new Intl.DateTimeFormat(
  "en-US-u-ca-persian",
  {
    timeZone: "UTC",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  },
);

interface PersianParts {
  year: number;
  month: number;
  day: number;
}

interface ParsedDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  millisecond: number;
  offsetMinutes: number | null;
}

const DATE_PATTERN =
  /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?\s*(Z|[+-]\d{2}:?\d{2}(?::\d{2})?)?$/;

function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x06f0),
    )
    .replace(/[٠-٩]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x0660),
    );
}

function parseOffset(offset: string | undefined): number | null {
  if (!offset) return null;
  if (offset === "Z") return 0;

  const match = offset.match(/^([+-])(\d{2}):?(\d{2})/);
  if (!match) return null;

  const sign = match[1] === "-" ? -1 : 1;
  const hours = Number(match[2]);
  const minutes = Number(match[3]);

  if (hours > 23 || minutes > 59) return null;

  return sign * (hours * 60 + minutes);
}

function parseParts(value: string): ParsedDateParts | null {
  const match = normalizeDigits(value.trim()).match(DATE_PATTERN);
  if (!match) return null;

  const [
    ,
    yearRaw,
    monthRaw,
    dayRaw,
    hourRaw,
    minuteRaw,
    secondRaw,
    millisecondRaw,
    offsetRaw,
  ] = match;

  const year = Number(yearRaw);
  const month = Number(monthRaw);
  const day = Number(dayRaw);
  const hour = hourRaw ? Number(hourRaw) : 0;
  const minute = minuteRaw ? Number(minuteRaw) : 0;
  const second = secondRaw ? Number(secondRaw) : 0;
  const millisecond = millisecondRaw
    ? Number(millisecondRaw.padEnd(3, "0"))
    : 0;
  const offsetMinutes = parseOffset(offsetRaw);

  if (
    year < 1 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  ) {
    return null;
  }

  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    millisecond,
    offsetMinutes,
  };
}

function getPersianParts(date: Date): PersianParts | null {
  const parts = persianDateFormatter.formatToParts(date);
  const values = new Map(
    parts.map((part) => [part.type, part.value]),
  );

  const year = Number(values.get("year"));
  const month = Number(values.get("month"));
  const day = Number(values.get("day"));

  if (
    !Number.isFinite(year) ||
    !Number.isFinite(month) ||
    !Number.isFinite(day)
  ) {
    return null;
  }

  return { year, month, day };
}

function comparePersianParts(
  actual: PersianParts,
  expected: PersianParts,
): number {
  return (
    actual.year - expected.year ||
    actual.month - expected.month ||
    actual.day - expected.day
  );
}

function jalaliToGregorian(
  jalali: PersianParts,
): PersianParts | null {
  // The Persian year is roughly Gregorian year - 621. Searching three years
  // around that estimate is more than enough and avoids a hard-coded
  // conversion table.
  const lowDay = Math.floor(
    Date.UTC(jalali.year + 620, 0, 1) / DAY_MS,
  );
  const highDay = Math.floor(
    Date.UTC(jalali.year + 623, 0, 1) / DAY_MS,
  );

  let low = lowDay;
  let high = highDay;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const date = new Date(mid * DAY_MS);
    const actual = getPersianParts(date);

    if (!actual) return null;

    const comparison = comparePersianParts(actual, jalali);

    if (comparison === 0) {
      return {
        year: date.getUTCFullYear(),
        month: date.getUTCMonth() + 1,
        day: date.getUTCDate(),
      };
    }

    if (comparison < 0) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return null;
}

function isJalaliYear(year: number): boolean {
  return year >= 1200 && year <= 1599;
}

function isValidGregorianDate(
  year: number,
  month: number,
  day: number,
): boolean {
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Returns a UTC ISO 8601 timestamp or `null` when the input cannot be parsed
 * confidently. Callers must omit invalid values instead of inventing dates.
 */
export function toGregorianIso(
  value: string | null | undefined,
): string | null {
  if (!value?.trim()) return null;

  const trimmed = value.trim();
  const parts = parseParts(trimmed);

  if (!parts) {
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime())
      ? null
      : parsed.toISOString();
  }

  const jalali = isJalaliYear(parts.year);
  let gregorian: PersianParts | null = null;

  if (jalali) {
    gregorian = jalaliToGregorian({
      year: parts.year,
      month: parts.month,
      day: parts.day,
    });
  } else if (isValidGregorianDate(parts.year, parts.month, parts.day)) {
    gregorian = {
      year: parts.year,
      month: parts.month,
      day: parts.day,
    };
  }

  if (!gregorian) return null;

  const offsetMinutes = jalali
    ? IRAN_OFFSET_MINUTES
    : (parts.offsetMinutes ?? IRAN_OFFSET_MINUTES);

  const utcMilliseconds =
    Date.UTC(
      gregorian.year,
      gregorian.month - 1,
      gregorian.day,
      parts.hour,
      parts.minute,
      parts.second,
      parts.millisecond,
    ) -
    offsetMinutes * 60_000;

  const date = new Date(utcMilliseconds);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function isValidIsoDate(value: string | null | undefined): boolean {
  if (!value) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString() === value;
}
