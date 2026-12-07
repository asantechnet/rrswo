import { forwardRef } from "react";
import { Switch as SwitchPrimitive } from "radix-ui";

const Switch = forwardRef(function Switch(
  { "aria-invalid": ariaInvalid, className, error = false, ...props },
  ref,
) {
  const hasError = error || ariaInvalid === true || ariaInvalid === "true";

  return (
    <SwitchPrimitive.Root
      {...props}
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 data-[state=checked]:bg-brand-primary data-[state=unchecked]:bg-surface-muted ${hasError ? "border-red-500 data-[state=checked]:bg-red-600" : "border-border"} ${className ?? ""}`}
      type="button"
    >
      <SwitchPrimitive.Thumb className="block size-4 shrink-0 rounded-full bg-white shadow-sm transition-transform data-[state=checked]:translate-x-5 rtl:data-[state=checked]:-translate-x-5" />
    </SwitchPrimitive.Root>
  );
});

export default Switch;
