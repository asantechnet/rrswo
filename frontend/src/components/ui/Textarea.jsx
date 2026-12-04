import { forwardRef } from "react";
import { fieldControlClassName } from "./fieldStyles";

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
      className={fieldControlClassName({
        className,
        error: hasError,
        extra: "w-full px-3 py-2 !text-base placeholder:text-muted/75 sm:!text-sm",
      })}
    />
  );
});

export default Textarea;
