import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import IconButton from "./IconButton";

function joinClasses(...classes) {
  return classes.filter(Boolean).join(" ");
}

/**
 * A controlled or uncontrolled modal for dashboard content.
 *
 * Pass a Button (or other single interactive element) as `trigger` to let
 * Radix manage its accessible trigger behavior. `dir` may be supplied for a
 * modal whose direction differs from the document direction.
 */
export default function Dialog({
  children,
  className,
  closeLabel = "Close dialog",
  defaultOpen,
  description,
  dir,
  onOpenChange,
  open,
  showClose = true,
  size = "default",
  title,
  trigger,
}) {
  const rootProps = open === undefined ? { defaultOpen } : { open };
  const contentAriaProps = description ? {} : { "aria-describedby": undefined };
  const sizeClass = size === "wide" ? "max-w-6xl" : "max-w-lg";

  return (
    <DialogPrimitive.Root {...rootProps} onOpenChange={onOpenChange}>
      {trigger && (
        <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
      )}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="ui-dialog-overlay fixed inset-0 z-50 bg-brand-primary/45 backdrop-blur-sm" />
        <DialogPrimitive.Content
          {...contentAriaProps}
          className={joinClasses(
            `ui-dialog-content fixed left-1/2 top-1/2 z-50 grid w-[calc(100%-2rem)] ${sizeClass} -translate-x-1/2 -translate-y-1/2 gap-5 rounded-md border border-border bg-white p-4 text-start shadow-2xl outline-none sm:w-full sm:p-6`,
            "max-h-[calc(100dvh-2rem)] overflow-y-auto",
            className,
          )}
          dir={dir}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 space-y-1.5">
              <DialogPrimitive.Title className="font-heading text-lg font-extrabold leading-6 text-ink">
                {title}
              </DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description className="text-sm leading-6 text-muted">
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            {showClose && (
              <DialogPrimitive.Close asChild>
                <IconButton
                  aria-label={closeLabel}
                  className="-me-2 -mt-2 text-muted hover:bg-surface-muted hover:text-ink"
                  size="sm"
                >
                  <X aria-hidden="true" className="size-4" />
                </IconButton>
              </DialogPrimitive.Close>
            )}
          </div>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
