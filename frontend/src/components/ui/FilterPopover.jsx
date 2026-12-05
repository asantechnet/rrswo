import { useId } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import Badge from "./Badge";
import Button from "./Button";

/**
 * An accessible filter panel. It intentionally stores no filter values;
 * features pass their own fields and apply/clear handlers.
 */
export default function FilterPopover({
  activeFilterCount = 0,
  activeFiltersLabel,
  align = "end",
  applyLabel,
  children,
  clearLabel,
  defaultOpen,
  dir,
  onApply,
  onClear,
  onOpenChange,
  open,
  side = "bottom",
  title,
  trigger,
  hideTitle = false,
}) {
  const titleId = useId();
  const rootProps = open === undefined ? { defaultOpen } : { open };

  return (
    <PopoverPrimitive.Root {...rootProps} onOpenChange={onOpenChange}>
      <PopoverPrimitive.Trigger asChild>{trigger}</PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align={align}
          aria-labelledby={titleId}
          className="ui-floating-content ui-popover-scroll z-50 grid max-h-[var(--radix-popover-content-available-height)] w-[calc(100vw-2rem)] sm:w-[min(22rem,calc(100vw-2rem))] gap-5 overflow-y-auto overscroll-contain rounded-md border border-border bg-white p-4 text-start shadow-card outline-none sm:p-5"
          collisionPadding={16}
          dir={dir}
          side={side}
          sideOffset={8}
        >
          <div className={hideTitle && !(activeFilterCount > 0 && activeFiltersLabel) ? "sr-only" : "flex items-start justify-between gap-4"}>
            <h2
              className={hideTitle ? "sr-only" : "font-heading text-sm font-extrabold text-ink sm:text-base"}
              id={titleId}
            >
              {title}
            </h2>
            {activeFilterCount > 0 && activeFiltersLabel && (
              <Badge variant="secondary">
                {activeFilterCount} {activeFiltersLabel}
              </Badge>
            )}
          </div>
          {children}
          {(onClear || onApply) && (
            <div className="flex flex-row justify-end gap-2 border-t border-border pt-4">
              {onClear && (
                <Button onClick={onClear} variant="outline">
                  {clearLabel}
                </Button>
              )}
              {onApply && (
                <PopoverPrimitive.Close asChild>
                  <Button onClick={onApply}>{applyLabel}</Button>
                </PopoverPrimitive.Close>
              )}
            </div>
          )}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
