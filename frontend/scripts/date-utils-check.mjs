import assert from "node:assert/strict";
import { localBlogDate } from "../src/dashboard/blog/blogDate.js";
import { formatBlogDate } from "../src/content/blogsContent.js";
import {
  calendarForLocale,
  calendarPartsToValue,
  daysInCalendarMonth,
  formatCalendarValue,
  shiftCalendarMonth,
  shiftJalaliMonth,
  valueToCalendarParts,
} from "../src/components/ui/dateUtils.js";

function equal(actual, expected, message) {
  assert.deepEqual(actual, expected, message);
}

equal(
  localBlogDate(new Date("2026-01-01T19:29:59Z")),
  "2026-01-01",
  "Kabul day before midnight",
);
equal(
  localBlogDate(new Date("2026-01-01T19:30:00Z")),
  "2026-01-02",
  "Kabul day after midnight",
);
equal(
  formatBlogDate("2026-01-02", "en"),
  "2 January 2026",
  "Date-only blog dates are not shifted by the viewer's timezone",
);
assert.match(
  formatBlogDate("2026-03-21", "fa"),
  /۱۴۰۵/,
  "Dari blog dates use the Solar Hijri calendar",
);
assert.match(
  formatBlogDate("2026-03-21", "ps"),
  /۱۴۰۵/,
  "Pashto blog dates use the Solar Hijri calendar",
);
equal(
  formatCalendarValue(
    valueToCalendarParts("2026-12-05", "ps", "date"),
    "ps",
    "date",
  ),
  "۱۴ لیندۍ ۱۴۰۵",
  "Pashto table dates use the date picker's Solar Hijri calendar",
);
equal(
  formatCalendarValue(
    valueToCalendarParts("2026-12-05", "fa", "date"),
    "fa",
    "date",
  ),
  "۱۴ قوس ۱۴۰۵",
  "Dari table dates use the date picker's Solar Hijri calendar",
);

// Known Nowruz boundaries (not just conversion round-trips).
equal(
  valueToCalendarParts("2026-03-21", "fa", "date"),
  { calendar: "jalali", year: 1405, month: 1, day: 1, hour: 0, minute: 0 },
  "2026-03-21 is 1405-01-01",
);
equal(
  valueToCalendarParts("2026-03-20", "ps", "date"),
  { calendar: "jalali", year: 1404, month: 12, day: 29, hour: 0, minute: 0 },
  "day before 1405 Nowruz remains 1404-12-29",
);
equal(
  calendarPartsToValue(
    { calendar: "jalali", year: 1403, month: 12, day: 30, hour: 0, minute: 0 },
    "fa",
    "date",
  ),
  "2025-03-20",
  "Jalali leap day has its known Gregorian date",
);
assert.equal(
  daysInCalendarMonth(1403, 12, "fa"),
  30,
  "1403 is a Jalali leap year",
);
assert.equal(
  daysInCalendarMonth(1404, 12, "ps"),
  29,
  "1404 is not a Jalali leap year",
);
assert.equal(
  calendarPartsToValue(
    { year: 1405, month: 1, day: 31, hour: 0, minute: 0 },
    "fa",
    "date",
  ),
  "2026-04-20",
  "end of Farvardin converts correctly",
);
assert.equal(
  calendarPartsToValue(
    { year: 1405, month: 2, day: 1, hour: 0, minute: 0 },
    "ps",
    "date",
  ),
  "2026-04-21",
  "next Jalali month boundary converts correctly",
);

// Value contracts for every picker mode, including preserved local wall time.
assert.equal(
  calendarPartsToValue(
    { year: 2026, month: 12, day: 1, hour: 0, minute: 0 },
    "en",
    "year",
  ),
  "2026",
);
assert.equal(
  calendarPartsToValue(
    { year: 2026, month: 12, day: 1, hour: 0, minute: 0 },
    "en",
    "month",
  ),
  "2026-12",
);
assert.equal(
  calendarPartsToValue(
    { year: 1405, month: 9, day: 1, hour: 0, minute: 0 },
    "fa",
    "year",
  ),
  "jalali:1405",
);
assert.equal(
  calendarPartsToValue(
    { year: 1405, month: 9, day: 1, hour: 0, minute: 0 },
    "ps",
    "month",
  ),
  "jalali:1405-09",
);
assert.equal(
  calendarPartsToValue(
    { year: 1405, month: 1, day: 1, hour: 9, minute: 30 },
    "fa",
    "datetime",
  ),
  "2026-03-21T09:30",
);
equal(
  valueToCalendarParts("2026-03-21T09:30", "ps", "datetime"),
  { calendar: "jalali", year: 1405, month: 1, day: 1, hour: 9, minute: 30 },
  "date-time keeps the chosen wall-clock fields",
);
equal(
  valueToCalendarParts("jalali:1405-09", "fa", "month"),
  { calendar: "jalali", year: 1405, month: 9, day: 1, hour: 0, minute: 0 },
  "Jalali month stays in its own calendar",
);

// Previous/next controls navigate calendar periods, including year boundaries.
equal(
  shiftCalendarMonth({ year: 2026, month: 1 }, -1),
  { year: 2025, month: 12 },
  "Gregorian previous month crosses into the previous year",
);
equal(
  shiftCalendarMonth({ year: 2026, month: 12 }, 1),
  { year: 2027, month: 1 },
  "Gregorian next month crosses into the next year",
);
equal(
  shiftJalaliMonth({ year: 1405, month: 1 }, -1),
  { year: 1404, month: 12 },
  "Jalali previous month crosses into the previous year",
);
equal(
  shiftJalaliMonth({ year: 1404, month: 12 }, 1),
  { year: 1405, month: 1 },
  "Jalali next month crosses into the next year",
);

assert.deepEqual(
  calendarForLocale("fa").months,
  [
    "حمل",
    "ثور",
    "جوزا",
    "سرطان",
    "اسد",
    "سنبله",
    "میزان",
    "عقرب",
    "قوس",
    "جدی",
    "دلو",
    "حوت",
  ],
  "Dari month names match CLDR fa-AF",
);
assert.deepEqual(
  calendarForLocale("ps").months,
  [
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
  "Pashto month names match CLDR ps",
);
