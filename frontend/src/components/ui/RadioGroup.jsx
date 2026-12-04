import { forwardRef, useId } from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";

const RadioGroup = forwardRef(function RadioGroup(
  {
    "aria-invalid": ariaInvalid,
    "aria-labelledby": ariaLabelledBy,
    className,
    disabled = false,
    error = false,
    id,
    labelId,
    options = [],
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const groupId = id ?? `radio-group-${generatedId}`;
  const hasError = error || ariaInvalid === true || ariaInvalid === "true";

  return (
    <RadioGroupPrimitive.Root
      {...props}
      ref={ref}
      aria-invalid={hasError || undefined}
      aria-labelledby={labelId ?? ariaLabelledBy}
      className={`grid gap-2 ${className ?? ""}`}
      disabled={disabled}
      id={groupId}
    >
      {options.map((option, index) => {
        const optionId = `${groupId}-option-${index}`;
        const optionDisabled = disabled || option.disabled;

        return (
          <div className="flex items-center gap-2.5" key={option.value}>
            <RadioGroupPrimitive.Item
              className={`flex size-5 shrink-0 items-center justify-center rounded-full border bg-white outline-none transition focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 data-[state=checked]:border-brand-primary data-[state=checked]:text-brand-primary ${hasError ? "border-red-500 data-[state=checked]:border-red-600 data-[state=checked]:text-red-600" : "border-border"}`}
              disabled={optionDisabled}
              id={optionId}
              value={option.value}
            >
              <RadioGroupPrimitive.Indicator className="size-2.5 rounded-full bg-current" />
            </RadioGroupPrimitive.Item>
            <label
              className={`text-sm text-ink ${optionDisabled ? "cursor-not-allowed opacity-55" : "cursor-pointer"}`}
              htmlFor={optionId}
            >
              {option.label}
            </label>
          </div>
        );
      })}
    </RadioGroupPrimitive.Root>
  );
});

RadioGroup.isFieldGroup = true;

export default RadioGroup;
