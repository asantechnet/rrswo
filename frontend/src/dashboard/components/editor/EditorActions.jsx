import Button from "../../../components/ui/Button";

/**
 * Submit controls only. A feature controls submission, validation, and any
 * draft/publish workflow; this component supplies consistent action behavior.
 */
export default function EditorActions({
  cancelLabel = "Cancel",
  className = "",
  disabled = false,
  draftAction,
  form,
  isSaving = false,
  onCancel,
  publishAction,
  saveLabel = "Save",
  savingLabel = "Saving",
  status,
  submitDisabled = false,
}) {
  const actionDisabled = disabled || isSaving;

  return (
    <div
      className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div aria-live="polite" className="min-h-5 text-sm text-muted">
        {status}
      </div>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
        {onCancel && (
          <Button
            disabled={actionDisabled}
            onClick={onCancel}
            type="button"
            variant="outline"
          >
            {cancelLabel}
          </Button>
        )}
        {draftAction && (
          <Button
            disabled={actionDisabled || draftAction.disabled}
            isLoading={draftAction.isLoading}
            loadingLabel={draftAction.loadingLabel ?? draftAction.label}
            onClick={draftAction.onClick}
            type="button"
            variant="outline"
          >
            {draftAction.label}
          </Button>
        )}
        {publishAction && (
          <Button
            disabled={actionDisabled || publishAction.disabled}
            isLoading={publishAction.isLoading}
            loadingLabel={publishAction.loadingLabel ?? publishAction.label}
            onClick={publishAction.onClick}
            type="button"
            variant="secondary"
          >
            {publishAction.label}
          </Button>
        )}
        <Button
          disabled={actionDisabled || submitDisabled}
          form={form}
          isLoading={isSaving}
          loadingLabel={savingLabel}
          type="submit"
        >
          {saveLabel}
        </Button>
      </div>
    </div>
  );
}
