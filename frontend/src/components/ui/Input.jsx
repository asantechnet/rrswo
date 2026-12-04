import { forwardRef } from "react";
import { fieldControlClassName } from "./fieldStyles";

const Input = forwardRef(function Input(
  { "aria-invalid": ariaInvalid, className, error = false, ...props },
  ref,
) {
  const hasError = error || ariaInvalid === true || ariaInvalid === "true";

  return (
    <input
      {...props}
      ref={ref}
      aria-invalid={hasError || undefined}
      className={fieldControlClassName({
        className,
        error: hasError,
        extra: "min-h-10 w-full px-3 py-2 !text-base placeholder:text-muted/75 sm:!text-sm",
      })}
    />
  );
});

export default Input;
