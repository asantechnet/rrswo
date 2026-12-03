import { forwardRef } from "react";

const Select = forwardRef(function Select(
  { "aria-invalid": ariaInvalid, children, className, error = false, placeholder, ...props },
  ref,
) {
  const hasError = error || ariaInvalid === true || ariaInvalid === "true";

  return (
    <select
      {...props}
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`min-h-10 w-full rounded-md border bg-white px-3 py-2 text-sm text-ink shadow-sm outline-none transition focus:border-brand-secondary focus:ring-4 focus:ring-brand-secondary/15 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-muted ${hasError ? "border-red-500 focus:border-red-500 focus:ring-red-500/15" : "border-border"} ${className ?? ""}`}
    >
      {placeholder && <option disabled hidden value="">{placeholder}</option>}
      {children}
    </select>
  );
});

export default Select;
