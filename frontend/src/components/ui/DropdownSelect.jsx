import { forwardRef, useId } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";
import { fieldControlClassName } from "./fieldStyles";

/**
 * A styled, controlled single-value select for dashboard fields.
 * Use `options` rather than native option elements. Native Select remains
 * available where native form submission or a simple public-site select fits.
 */
const DropdownSelect = forwardRef(function DropdownSelect(
  {
    "aria-invalid": ariaInvalid,
    className,
    disabled = false,
    dir,
    error = false,
    id,
    onValueChange,
    options = [],
    placeholder,
    required = false,
    value,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const triggerId = id ?? `dropdown-select-${generatedId}`;
  const hasError = error || ariaInvalid === true || ariaInvalid === "true";

  return (
    <SelectPrimitive.Root
      dir={dir}
      disabled={disabled}
      onValueChange={onValueChange}
      value={value}
    >
      <SelectPrimitive.Trigger
        {...props}
        ref={ref}
        aria-invalid={hasError || undefined}
        aria-required={required || undefined}
        className={fieldControlClassName({
          className,
          error: hasError,
          extra: "inline-flex min-h-10 w-full items-center justify-between gap-3 px-3 py-2 text-start !text-base data-[placeholder]:text-muted/75 sm:!text-sm",
        })}
        dir={dir}
        id={triggerId}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon asChild>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted transition-transform duration-200 data-[state=open]:rotate-180" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          className="ui-floating-content z-50 max-h-[min(18rem,var(--radix-select-content-available-height))] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border border-border bg-white p-1.5 text-start shadow-card"
          collisionPadding={8}
          dir={dir}
          position="popper"
          sideOffset={6}
        >
          <SelectPrimitive.Viewport className="ui-popover-scroll p-0.5">
            {options.map((option) => (
              <SelectPrimitive.Item
                className="relative flex min-h-9 cursor-default select-none items-center rounded-[0.25rem] py-2 ps-8 pe-3 text-sm text-ink outline-none transition data-[highlighted]:bg-brand-secondary/10 data-[highlighted]:text-brand-primary data-[disabled]:pointer-events-none data-[disabled]:opacity-45"
                disabled={option.disabled}
                key={option.value}
                value={option.value}
              >
                <SelectPrimitive.ItemIndicator className="absolute start-2 inline-flex size-4 items-center justify-center text-brand-primary">
                  <Check aria-hidden="true" className="size-3.5" />
                </SelectPrimitive.ItemIndicator>
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
});

export default DropdownSelect;
