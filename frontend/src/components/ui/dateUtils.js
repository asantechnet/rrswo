import {
  isValidJalaaliDate,
  jalaaliMonthLength,
  toGregorian,
  toJalaali,
} from "jalaali-js";

// Month spellings are aligned with Unicode CLDR fa-AF and ps Persian-calendar data.
const calendars = {
  en: {
    months: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
    weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    weekStartsOn: 0,
  },
  fa: {
    months: [
      "حمل",
      "ثور",
      "جوزا",
      "سرطان",
      "اسد",
      "سنبلهٔ",
      "میزان",
      "عقرب",
      "قوس",
      "جدی",
      "دلو",
      "حوت",
    ],
    weekdays: ["ش", "ی", "د", "س", "چ", "پ", "ج"],
    weekStartsOn: 6,
  },
  ps: {
    months: [
      "وری",
      "غویی",
      "غبرگولی",
      "چنگاښ",
      "زمری",
      "وږی",
      "تله",
      "لړم",
      "لیندۍ",
      "مرغومی",
      "سلواغه",
      "کب",
    ],
    weekdays: ["ش", "ی", "د", "س", "چ", "پ", "ج"],
    weekStartsOn: 6,
  },
};

export function calendarForLocale(locale = "en") {
  return calendars[locale] ?? calendars.en;
}
export function usesJalaliCalendar(locale) {
  return locale === "fa" || locale === "ps";
}
function pad(value) {
  return String(value).padStart(2, "0");
}
function isValidGregorianDate(year, month, day) {
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function parseGregorianValue(value, mode) {
  if (!value || typeof value !== "string") return null;
  const match = value.match(
    /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?(?:T(\d{2}):(\d{2}))?$/,
  );
  if (!match) return null;
  const [, year, month = "01", day = "01", hour = "00", minute = "00"] = match;
  const parsed = {
    calendar: "gregorian",
    year: Number(year),
    month: Number(month),
    day: Number(day),
    hour: Number(hour),
    minute: Number(minute),
  };
  if (
    !isValidGregorianDate(parsed.year, parsed.month, parsed.day) ||
    parsed.hour > 23 ||
    parsed.minute > 59
  )
    return null;
  if (mode === "year" && !/^\d{4}$/.test(value)) return null;
  if (mode === "month" && !/^\d{4}-\d{2}$/.test(value)) return null;
  if (mode === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  if (mode === "datetime" && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))
    return null;
  return parsed;
}

function parseJalaliPeriodValue(value, mode) {
  if (
    !value ||
    typeof value !== "string" ||
    (mode !== "month" && mode !== "year")
  )
    return null;
  const match = value.match(/^jalali:(\d{4})(?:-(\d{2}))?$/);
  if (!match) return null;
  const [, year, month = "01"] = match;
  const parsed = {
    calendar: "jalali",
    year: Number(year),
    month: Number(month),
    day: 1,
    hour: 0,
    minute: 0,
  };
  if (!isValidJalaaliDate(parsed.year, parsed.month, parsed.day)) return null;
  if (mode === "year" && !/^jalali:\d{4}$/.test(value)) return null;
  if (mode === "month" && !/^jalali:\d{4}-\d{2}$/.test(value)) return null;
  return parsed;
}

function parseValue(value, mode) {
  return (
    parseJalaliPeriodValue(value, mode) ?? parseGregorianValue(value, mode)
  );
}

export function currentCalendarParts(locale) {
  const now = new Date();
  return gregorianToCalendarParts(
    {
      calendar: "gregorian",
      day: now.getDate(),
      hour: now.getHours(),
      minute: now.getMinutes(),
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    },
    locale,
  );
}

export function valueToCalendarParts(value, locale, mode) {
  const parsed = parseValue(value, mode);
  if (!parsed) return null;
  if (parsed.calendar === "jalali")
    return usesJalaliCalendar(locale)
      ? parsed
      : calendarToGregorianParts(parsed, "fa");
  return gregorianToCalendarParts(parsed, locale);
}

function gregorianToCalendarParts(parts, locale) {
  if (!usesJalaliCalendar(locale)) return parts;
  const converted = toJalaali(parts.year, parts.month, parts.day);
  return {
    ...parts,
    calendar: "jalali",
    day: converted.jd,
    month: converted.jm,
    year: converted.jy,
  };
}

function calendarToGregorianParts(parts, locale) {
  if (!usesJalaliCalendar(locale)) return parts;
  if (!isValidJalaaliDate(parts.year, parts.month, parts.day)) return null;
  const converted = toGregorian(parts.year, parts.month, parts.day);
  return {
    ...parts,
    calendar: "gregorian",
    day: converted.gd,
    month: converted.gm,
    year: converted.gy,
  };
}

export function calendarPartsToValue(parts, locale, mode) {
  // A Jalali month/year spans Gregorian periods: retain identity, never coerce it.
  if ((mode === "month" || mode === "year") && usesJalaliCalendar(locale))
    return mode === "year"
      ? `jalali:${parts.year}`
      : `jalali:${parts.year}-${pad(parts.month)}`;
  const gregorian = calendarToGregorianParts(parts, locale);
  if (!gregorian) return "";
  const date = `${gregorian.year}-${pad(gregorian.month)}-${pad(gregorian.day)}`;
  if (mode === "year") return String(gregorian.year);
  if (mode === "month") return `${gregorian.year}-${pad(gregorian.month)}`;
  if (mode === "datetime")
    return `${date}T${pad(gregorian.hour)}:${pad(gregorian.minute)}`;
  return date;
}

export function daysInCalendarMonth(year, month, locale) {
  return usesJalaliCalendar(locale)
    ? jalaaliMonthLength(year, month)
    : new Date(year, month, 0).getDate();
}
export function firstWeekdayOfCalendarMonth(year, month, locale) {
  const gregorian = calendarToGregorianParts(
    { year, month, day: 1, hour: 0, minute: 0 },
    locale,
  );
  return new Date(gregorian.year, gregorian.month - 1, gregorian.day).getDay();
}
export function shiftCalendarMonth({ month, year }, amount) {
  const date = new Date(year, month - 1 + amount, 1);
  return { month: date.getMonth() + 1, year: date.getFullYear() };
}
export function shiftJalaliMonth({ month, year }, amount) {
  const nextMonth = month - 1 + amount;
  return {
    month: (((nextMonth % 12) + 12) % 12) + 1,
    year: year + Math.floor(nextMonth / 12),
  };
}

export function formatCalendarValue(parts, locale, mode) {
  const calendar = calendarForLocale(locale);
  const numberFormatter = new Intl.NumberFormat(
    locale === "en" ? "en" : `${locale}-AF`,
    { useGrouping: false },
  );
  const number = (value) => numberFormatter.format(value);
  const month = calendar.months[parts.month - 1];
  if (mode === "year") return number(parts.year);
  if (mode === "month") return `${month} ${number(parts.year)}`;
  const date = `${number(parts.day)} ${month} ${number(parts.year)}`;
  return mode === "datetime"
    ? `${date} · ${number(String(parts.hour).padStart(2, "0"))}:${number(String(parts.minute).padStart(2, "0"))}`
    : date;
}
