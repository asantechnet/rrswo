import { forwardRef } from "react";

const Textarea = forwardRef(function Textarea(
  { "aria-invalid": ariaInvalid, className, error = false, ...props },
  ref,
) {
  const hasError = error || ariaInvalid === true || ariaInvalid === "true";

  return (
    <textarea
      {...props}
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`w-full rounded-md border bg-white px-3 py-2 text-sm text-ink shadow-sm outline-none transition placeholder:text-muted/75 focus:border-brand-secondary focus:ring-4 focus:ring-brand-secondary/15 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-muted ${hasError ? "border-red-500 focus:border-red-500 focus:ring-red-500/15" : "border-border"} ${className ?? ""}`}
    />
  );
});

export default Textarea;
