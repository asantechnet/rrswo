import { forwardRef, useEffect, useId, useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import Button from "./Button";
import DropdownSelect from "./DropdownSelect";
import { fieldControlClassName } from "./fieldStyles";
import {
  calendarForLocale,
  calendarPartsToValue,
  currentCalendarParts,
  daysInCalendarMonth,
  firstWeekdayOfCalendarMonth,
  formatCalendarValue,
  shiftCalendarMonth,
  shiftJalaliMonth,
  usesJalaliCalendar,
  valueToCalendarParts,
} from "./dateUtils";

const copy = {
  en: { clear: "Clear", next: "Next", previous: "Previous", selectDate: "Select date", today: "Today", hour: "Hour", minute: "Minute" },
  fa: { clear: "پاک کردن", next: "ماه بعد", previous: "ماه قبل", selectDate: "انتخاب تاریخ", today: "امروز", hour: "ساعت", minute: "دقیقه" },
  ps: { clear: "پاکول", next: "راتلونکې میاشت", previous: "مخکنۍ میاشت", selectDate: "نېټه وټاکئ", today: "نن", hour: "ساعت", minute: "دقیقه" },
};

function joinClasses(...classes) {
  return classes.filter(Boolean).join(" ");
}

function sameDate(first, second) {
  return first.year === second.year && first.month === second.month && first.day === second.day;
}

/**
 * Controlled custom date picker. Exact dates return Gregorian YYYY-MM-DD and
 * date-times return YYYY-MM-DDTHH:mm local wall time (without an offset).
 * Gregorian periods return YYYY or YYYY-MM; Dari/Pashto Jalali periods return
 * jalali:YYYY or jalali:YYYY-MM so their calendar identity is never lost.
 */
const DatePicker = forwardRef(function DatePicker(
  {
    "aria-invalid": ariaInvalid,
    className,
    disabled = false,
    dir,
    error = false,
    id,
    locale = "en",
    mode = "date",
    onChange,
    placeholder,
    required = false,
    value,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const triggerId = id ?? `date-picker-${generatedId}`;
  const labels = copy[locale] ?? copy.en;
  const normalizedLocale = locale === "fa" || locale === "ps" ? locale : "en";
  const calendar = calendarForLocale(normalizedLocale);
  const selected = valueToCalendarParts(value, normalizedLocale, mode);
  const selectedMonth = selected?.month;
  const selectedYear = selected?.year;
  const initialParts = selected ?? currentCalendarParts(normalizedLocale);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState({ year: initialParts.year, month: initialParts.month });
  const hasError = error || ariaInvalid === true || ariaInvalid === "true";
  const displayValue = selected ? formatCalendarValue(selected, normalizedLocale, mode) : placeholder ?? labels.selectDate;
  const isDateMode = mode === "date" || mode === "datetime";
  const isMonthMode = mode === "month";
  const isYearMode = mode === "year";
  const isJalali = usesJalaliCalendar(normalizedLocale);
  const calendarDays = useMemo(() => Array.from({ length: daysInCalendarMonth(view.year, view.month, normalizedLocale) }, (_, index) => index + 1), [normalizedLocale, view]);
  const leadingDays = (firstWeekdayOfCalendarMonth(view.year, view.month, normalizedLocale) - calendar.weekStartsOn + 7) % 7;
  const today = currentCalendarParts(normalizedLocale);

  useEffect(() => {
    if (selectedYear && selectedMonth) setView({ year: selectedYear, month: selectedMonth });
  }, [selectedMonth, selectedYear]);

  function updateView(amount) {
    setView((current) => (isJalali ? shiftJalaliMonth(current, amount) : shiftCalendarMonth(current, amount)));
  }

  function commit(nextParts, shouldClose = mode !== "datetime") {
    onChange?.(calendarPartsToValue(nextParts, normalizedLocale, mode));
    if (shouldClose) setOpen(false);
  }

  function selectDay(day) {
    const parts = { ...(selected ?? initialParts), ...view, day };
    commit(parts);
  }

  function selectMonth(month) {
    const parts = { ...(selected ?? initialParts), year: view.year, month, day: 1 };
    if (isMonthMode) commit(parts);
    else setView({ year: view.year, month });
  }

  function selectYear(year) {
    const parts = { ...(selected ?? initialParts), year, month: isYearMode ? 1 : view.month, day: 1 };
    if (isYearMode) commit(parts);
    else setView({ year, month: view.month });
  }

  function setTime(unit, nextValue) {
    const current = selected ?? initialParts;
    commit({ ...current, [unit]: Number(nextValue) }, false);
  }

  function selectToday() {
    commit(today);
    setView({ year: today.year, month: today.month });
  }

  const visibleYears = Array.from({ length: 12 }, (_, index) => view.year - 5 + index);
  const hourOptions = Array.from({ length: 24 }, (_, hour) => ({ label: String(hour).padStart(2, "0"), value: String(hour) }));
  const minuteOptions = Array.from({ length: 60 }, (_, minute) => ({ label: String(minute).padStart(2, "0"), value: String(minute) }));

  return (
    <PopoverPrimitive.Root onOpenChange={setOpen} open={open}>
      <PopoverPrimitive.Trigger asChild>
        <Button
          {...props}
          ref={ref}
          aria-invalid={hasError || undefined}
          aria-required={required || undefined}
          className={fieldControlClassName({
            className,
            error: hasError,
            extra: "inline-flex min-h-10 w-full flex-nowrap items-center justify-between gap-2 px-3 py-2 text-start !text-sm font-normal focus-visible:outline-none sm:!text-base",
          })}
          disabled={disabled}
          dir={dir}
          id={triggerId}
          variant="unstyled"
        >
          <span className="flex min-w-0 items-center gap-2">
            {mode === "datetime" ? (
              <Clock3 aria-hidden="true" className="size-4 shrink-0 text-muted" />
            ) : (
              <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-muted" />
            )}
            <span className={selected ? "truncate" : "truncate text-muted/75"}>{displayValue}</span>
          </span>
          <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted rtl:rotate-180" />
        </Button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          aria-label={labels.selectDate}
          className="ui-floating-content ui-popover-scroll z-50 grid max-h-[var(--radix-popover-content-available-height)] w-[min(21rem,calc(100vw-2rem))] gap-4 overflow-y-auto overscroll-contain rounded-md border border-border bg-white p-4 text-start shadow-card sm:p-5"
          collisionPadding={8}
          dir={dir}
          sideOffset={8}
        >
          <div className="flex items-center justify-between gap-2">
            <Button aria-label={labels.previous} onClick={() => updateView(isYearMode ? -12 : -1)} size="sm" variant="outline">
              <ChevronLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
            </Button>
            <p className="text-sm font-extrabold text-ink">
              {isYearMode ? view.year : `${calendar.months[view.month - 1]} ${view.year}`}
            </p>
            <Button aria-label={labels.next} onClick={() => updateView(isYearMode ? 12 : 1)} size="sm" variant="outline">
              <ChevronRight aria-hidden="true" className="size-4 rtl:rotate-180" />
            </Button>
          </div>

          {isDateMode && (
            <div className="grid grid-cols-7 gap-1 text-center">
              {calendar.weekdays.map((weekday) => <span className="py-1 text-xs font-bold text-muted" key={weekday}>{weekday}</span>)}
              {Array.from({ length: leadingDays }, (_, index) => <span aria-hidden="true" key={`empty-${index}`} />)}
              {calendarDays.map((day) => {
                const date = { ...(selected ?? initialParts), ...view, day };
                const selectedDay = selected && sameDate(date, selected);
                const todayDay = sameDate(date, today);
                return (
                  <button
                    aria-label={`${day} ${calendar.months[view.month - 1]} ${view.year}`}
                    aria-pressed={selectedDay || undefined}
                    className={joinClasses(
                      "grid size-9 place-items-center rounded-[0.25rem] text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-1",
                      selectedDay && "bg-brand-primary font-bold text-white",
                      !selectedDay && todayDay && "bg-brand-secondary/15 font-bold text-brand-primary",
                      !selectedDay && !todayDay && "text-ink hover:bg-brand-secondary/10",
                    )}
                    key={day}
                    onClick={() => selectDay(day)}
                    type="button"
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          )}

          {isMonthMode && (
            <div className="grid grid-cols-3 gap-2">
              {calendar.months.map((month, index) => (
                <button
                  aria-pressed={selected?.year === view.year && selected?.month === index + 1}
                  className={joinClasses(
                    "min-h-9 rounded-[0.25rem] px-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-1",
                    selected?.year === view.year && selected?.month === index + 1 ? "bg-brand-primary text-white" : "bg-surface-muted text-ink hover:bg-brand-secondary/10",
                  )}
                  key={month}
                  onClick={() => selectMonth(index + 1)}
                  type="button"
                >
                  {month}
                </button>
              ))}
            </div>
          )}

          {isYearMode && (
            <div className="grid grid-cols-3 gap-2">
              {visibleYears.map((year) => (
                <button
                  aria-pressed={selected?.year === year}
                  className={joinClasses(
                    "min-h-9 rounded-[0.25rem] px-2 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-1",
                    selected?.year === year ? "bg-brand-primary text-white" : "bg-surface-muted text-ink hover:bg-brand-secondary/10",
                  )}
                  key={year}
                  onClick={() => selectYear(year)}
                  type="button"
                >
                  {year}
                </button>
              ))}
            </div>
          )}

          {mode === "datetime" && (
            <div className="grid grid-cols-2 gap-3 border-t border-border pt-4">
              <DropdownSelect
                aria-label={labels.hour}
                dir={dir}
                onValueChange={(nextValue) => setTime("hour", nextValue)}
                options={hourOptions}
                placeholder={labels.hour}
                value={String((selected ?? initialParts).hour).padStart(2, "0")}
              />
              <DropdownSelect
                aria-label={labels.minute}
                dir={dir}
                onValueChange={(nextValue) => setTime("minute", nextValue)}
                options={minuteOptions}
                placeholder={labels.minute}
                value={String((selected ?? initialParts).minute).padStart(2, "0")}
              />
            </div>
          )}

          <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
            <Button onClick={selectToday} size="sm" variant="outline">{labels.today}</Button>
            {value && <Button onClick={() => { onChange?.(""); setOpen(false); }} size="sm" variant="unstyled" className="text-muted hover:text-ink">{labels.clear}</Button>}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
});

export default DatePicker;
