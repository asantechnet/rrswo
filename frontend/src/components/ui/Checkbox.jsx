import { forwardRef } from "react";

const Checkbox = forwardRef(function Checkbox(
  { "aria-invalid": ariaInvalid, className, error = false, ...props },
  ref,
) {
  const hasError = error || ariaInvalid === true || ariaInvalid === "true";

  return (
    <input
      {...props}
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`size-4 shrink-0 rounded border bg-white text-brand-primary accent-[var(--brand-primary)] outline-none transition focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 ${hasError ? "border-red-500" : "border-border"} ${className ?? ""}`}
      type="checkbox"
    />
  );
});

export default Checkbox;
