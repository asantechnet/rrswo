import { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import Button from "./Button";

/**
 * A controlled confirmation dialog for an action whose result is handled by
 * its caller. Keep `open` true while `isPending` is true, then close it after
 * the caller's action succeeds.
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
    <AlertDialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Overlay className="fixed inset-0 z-50 bg-brand-primary/45 backdrop-blur-sm" />
        <AlertDialogPrimitive.Content
          {...contentAriaProps}
          className="fixed start-1/2 top-1/2 z-50 grid w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-5 rounded-xl border border-border bg-white p-5 text-start shadow-2xl outline-none sm:w-full sm:p-6"
          dir={dir}
        >
          <div className="space-y-1.5">
            <AlertDialogPrimitive.Title className="font-heading text-lg font-extrabold leading-6 text-ink">
              {title}
            </AlertDialogPrimitive.Title>
            {description && (
              <AlertDialogPrimitive.Description className="text-sm leading-6 text-muted">
                {description}
              </AlertDialogPrimitive.Description>
            )}
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <AlertDialogPrimitive.Cancel asChild>
              <Button disabled={isPending} variant="outline">
                {cancelLabel}
              </Button>
            </AlertDialogPrimitive.Cancel>
            <AlertDialogPrimitive.Action asChild>
              <Button
                isLoading={isPending}
                loadingLabel={`${confirmLabel} in progress`}
                onClick={handleConfirm}
                variant={confirmVariant === "destructive" ? "destructive" : "primary"}
              >
                {confirmLabel}
              </Button>
            </AlertDialogPrimitive.Action>
          </div>
        </AlertDialogPrimitive.Content>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  );
}
