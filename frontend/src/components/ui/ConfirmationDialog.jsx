import { Dialog as DialogPrimitive } from "radix-ui";
import Button from "./Button";

/**
 * A controlled confirmation dialog for an action whose result is handled by
 * its caller. It uses Radix Dialog for focus management and Escape handling,
 * but deliberately never dismisses from an outside pointer interaction.
 */
export default function ConfirmationDialog({
  cancelLabel = "Cancel",
  confirmLabel = "Confirm",
  confirmVariant = "primary",
  description,
  dir,
  isPending = false,
  onConfirm,
  onOpenChange,
  open,
  pendingLabel,
  title,
}) {
  const contentAriaProps = description ? {} : { "aria-describedby": undefined };

  function handleOpenChange(nextOpen) {
    if (!isPending) onOpenChange?.(nextOpen);
  }

  function handleConfirm(event) {
    event.preventDefault();
    if (!isPending) onConfirm?.();
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="ui-dialog-overlay fixed inset-0 z-50 bg-brand-primary/45 backdrop-blur-sm" />
        <DialogPrimitive.Content
          {...contentAriaProps}
          className="ui-dialog-content fixed left-1/2 top-1/2 z-50 grid w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-5 rounded-md border border-border bg-white p-4 text-start shadow-2xl outline-none sm:w-full sm:p-6"
          dir={dir}
          onEscapeKeyDown={(event) => { if (isPending) event.preventDefault(); }}
          // A confirmation must be a deliberate decision: only Cancel or
          // Escape may dismiss it while idle. Radix otherwise closes on an
          // outside pointer-down.
          onPointerDownOutside={(event) => event.preventDefault()}
        >
          <div className="space-y-1.5">
            <DialogPrimitive.Title className="font-heading text-lg font-extrabold leading-6 text-ink">
              {title}
            </DialogPrimitive.Title>
            {description && (
              <DialogPrimitive.Description className="text-sm leading-6 text-muted">
                {description}
              </DialogPrimitive.Description>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <DialogPrimitive.Close asChild>
              <Button disabled={isPending} variant="outline">
                {cancelLabel}
              </Button>
            </DialogPrimitive.Close>
            <Button
              isLoading={isPending}
              loadingLabel={pendingLabel ?? `${confirmLabel} in progress`}
              onClick={handleConfirm}
              variant={
                confirmVariant === "destructive" ? "destructive" : "primary"
              }
            >
              {confirmLabel}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
