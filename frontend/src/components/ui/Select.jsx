import { forwardRef } from "react";
import { fieldControlClassName } from "./fieldStyles";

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
      className={fieldControlClassName({
        className,
        error: hasError,
        extra: "min-h-10 w-full px-3 py-2 !text-base sm:!text-sm",
      })}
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
