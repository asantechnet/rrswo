import { forwardRef } from "react";

const Select = forwardRef(function Select(
  {
    "aria-invalid": ariaInvalid,
    children,
    className,
    error = false,
    placeholder,
    ...props
  },
  ref,
) {
  const hasError = error || ariaInvalid === true || ariaInvalid === "true";

  return (
    <select
      {...props}
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`min-h-10 w-full rounded-md border bg-white px-3 py-2 !text-base text-ink shadow-[0_1px_2px_rgb(14_35_102_/_0.035)] outline-none transition-[border-color,box-shadow,background-color] duration-200 hover:border-brand-secondary/55 focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/12 sm:!text-sm disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-muted ${hasError ? "border-red-500 hover:border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/12" : "border-border"} ${className ?? ""}`}
    >
      {placeholder && (
        <option disabled hidden value="">
          {placeholder}
        </option>
      )}
      {children}
    </select>
  );
});

export default Select;
