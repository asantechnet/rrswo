import { useEffect, useId, useMemo, useState } from "react";
import { FileIcon, ImageIcon, RotateCcw, Upload, X } from "lucide-react";
import Button from "../../../components/ui/Button";
import Field from "../../../components/ui/Field";
import Tooltip from "../../../components/ui/Tooltip";

const defaultMessages = {
  existingFile: "Existing file",
  existingFileMarkedForRemoval:
    "The existing file will be removed when this form is saved.",
  fileTooLarge: "This file is too large.",
  fileTypeNotAllowed: "This file type is not allowed.",
  newFile: "New file selected",
  removeExistingFile: "Remove existing file",
  removeSelectedFile: "Remove selected file",
  replaceFile: "Replace file",
  restoreExistingFile: "Keep existing file",
  undoRemoval: "Undo removal",
  selectedImagePreview: "Selected image preview",
  selectFile: "Select file",
  chooseMedia: "Choose from media library",
};

function joinClasses(...classes) {
  return classes.filter(Boolean).join(" ");
}

function isImageFile(file) {
  return Boolean(file?.type?.startsWith("image/"));
}

function isImageUrl(url) {
  return /\.(avif|gif|ico|jpe?g|png|svg|webp)(?:$|[?#])/i.test(url ?? "");
}

function matchesAcceptedType(file, accept) {
  if (!accept) return true;
  const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;

  return accept.split(",").some((rawRule) => {
    const rule = rawRule.trim().toLowerCase();
    if (!rule) return false;
    if (rule.startsWith(".")) return rule === extension;
    if (rule.endsWith("/*"))
      return file.type.toLowerCase().startsWith(rule.slice(0, -1));
    return file.type.toLowerCase() === rule;
  });
}

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes)) return "";
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function FilePickerControl({
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  accept,
  "aria-label": ariaLabel,
  className,
  disabled = false,
  dir,
  existingFile,
  existingImageUrl,
  helpText,
  id,
  labelId,
  maxSizeBytes,
  messages,
  onBlur,
  onChooseMedia,
  allowRemoveExisting = true,
  onChange,
  chooseMediaLabel,
  previewClassName = "",
  previewAreaClassName = "",
  previewImageClassName = "",
  previewObjectFit = "object-cover",
  showFileNameOnly = false,
  required,
  value,
  variant = "compactPreview",
}) {
  const generatedId = useId();
  const inputId = `${id ?? `file-input-${generatedId}`}-input`;
  const [localError, setLocalError] = useState("");
  const [failedPreviewUrls, setFailedPreviewUrls] = useState([]);
  const selectedFile = value?.file instanceof File ? value.file : null;
  const selectedMedia =
    value?.media?.id && value?.media?.url ? value.media : null;
  const visibleExistingFile =
    existingFile ?? (existingImageUrl ? { url: existingImageUrl } : null);
  const hasSelectedAsset = Boolean(selectedFile || selectedMedia);
  const showExistingFile =
    Boolean(visibleExistingFile?.url) &&
    !value?.removeExisting &&
    !hasSelectedAsset;
  const showRemovalNotice =
    Boolean(visibleExistingFile?.url) &&
    Boolean(value?.removeExisting) &&
    !hasSelectedAsset;
  const selectedPreviewUrl = useMemo(() => {
    if (!selectedFile || !isImageFile(selectedFile)) return "";
    return URL.createObjectURL(selectedFile);
  }, [selectedFile]);
  const displayMessages = { ...defaultMessages, ...messages };
  const fieldError = localError || ariaInvalid;

  useEffect(() => {
    if (!selectedPreviewUrl) return undefined;
    return () => URL.revokeObjectURL(selectedPreviewUrl);
  }, [selectedPreviewUrl]);

  const changeValue = (nextValue) => onChange?.(nextValue);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!matchesAcceptedType(file, accept)) {
      setLocalError(displayMessages.fileTypeNotAllowed);
      return;
    }
    if (maxSizeBytes && file.size > maxSizeBytes) {
      setLocalError(displayMessages.fileTooLarge);
      return;
    }

    setLocalError("");
    changeValue({ file, media: null, removeExisting: false });
  };

  const clearSelectedFile = () => {
    setLocalError("");
    changeValue({
      file: null,
      media: null,
      removeExisting: Boolean(value?.removeExisting),
    });
  };

  const removeExistingFile = () => {
    setLocalError("");
    changeValue({ file: null, media: null, removeExisting: true });
  };

  const restoreExistingFile = () => {
    setLocalError("");
    changeValue({ file: null, media: null, removeExisting: false });
  };

  const displayedFile =
    selectedFile ??
    selectedMedia ??
    (showExistingFile ? visibleExistingFile : null);
  const displayedImage = selectedFile
    ? isImageFile(selectedFile)
    : selectedMedia
      ? true
      : showExistingFile &&
        (visibleExistingFile?.isImage || isImageUrl(visibleExistingFile?.url));
  const displayUrl = selectedFile
    ? selectedPreviewUrl
    : (selectedMedia?.url ?? visibleExistingFile?.url);
  const displayName =
    selectedFile?.name ?? selectedMedia?.filename ?? visibleExistingFile?.name;
  const canDisplayImage =
    displayedImage && displayUrl && !failedPreviewUrls.includes(displayUrl);
  const compactPreview = variant === "compactPreview";
  const PickerSurface = onChooseMedia ? "button" : "label";
  const pickerSurfaceProps = onChooseMedia
    ? { disabled, onClick: onChooseMedia, type: "button" }
    : { htmlFor: inputId };

  return (
    <div
      aria-describedby={ariaDescribedBy}
      aria-invalid={fieldError ? "true" : undefined}
      aria-labelledby={labelId}
      className={joinClasses("w-full space-y-3", className)}
      dir={dir}
      role="group"
    >
      <input
        accept={accept}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        className="sr-only"
        disabled={disabled || Boolean(onChooseMedia)}
        id={inputId}
        onBlur={onBlur}
        onChange={handleFileChange}
        onClick={(event) => {
          event.currentTarget.value = "";
        }}
        required={required}
        type="file"
      />
      {compactPreview ? (
        <div className="relative w-full">
          <PickerSurface
            {...pickerSurfaceProps}
            className={joinClasses(
              `flex w-full ${previewAreaClassName || "min-h-44"} cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-brand-secondary/50 bg-surface-muted p-4 text-center transition-colors`,
              fieldError
                ? "border-red-400 bg-red-50/45"
                : "border-border hover:border-brand-secondary hover:bg-brand-secondary/5 focus-within:border-brand-secondary focus-within:bg-brand-secondary/5",
              disabled && "cursor-not-allowed opacity-55",
            )}
          >
            {showFileNameOnly && displayedFile && !displayedImage ? (
              <span className="max-w-full truncate text-sm font-bold text-ink" title={displayName}>{displayName}</span>
            ) : canDisplayImage ? (
              <img
                alt={
                  displayName
                    ? `${displayMessages.selectedImagePreview}: ${displayName}`
                    : displayMessages.selectedImagePreview
                }
                className={`${previewImageClassName || "h-32 w-full p-4"} rounded-md ${previewObjectFit} ${previewClassName}`}
                src={displayUrl}
                onError={() => {
                  setFailedPreviewUrls((urls) =>
                    urls.includes(displayUrl) ? urls : [...urls, displayUrl],
                  );
                }}
              />
            ) : (
              <>
                <span
                  aria-hidden="true"
                  className="mb-3 grid size-10 place-items-center rounded-full bg-brand-primary/10 text-brand-primary"
                >
                  <Upload className="size-5" />
                </span>
                <span className="text-sm font-bold text-ink">
                  {onChooseMedia
                    ? (chooseMediaLabel ?? displayMessages.chooseMedia)
                    : ariaLabel}
                </span>
                {displayedFile && displayName && !displayedImage && <span className="mt-1 max-w-full truncate text-xs text-muted">{displayName}</span>}
                {helpText && (
                  <span className="field-help mt-1 max-w-sm text-xs leading-5 text-slate-400">
                    {helpText}
                  </span>
                )}
              </>
            )}
          </PickerSurface>
          {displayedFile && (hasSelectedAsset || allowRemoveExisting) && (
            <Tooltip
              content={
                hasSelectedAsset
                  ? displayMessages.removeSelectedFile
                  : displayMessages.removeExistingFile
              }
            >
              <button
                aria-label={
                  hasSelectedAsset
                    ? displayMessages.removeSelectedFile
                    : displayMessages.removeExistingFile
                }
                className="absolute end-2 top-2 grid size-9 place-items-center rounded-md border border-border bg-white/95 text-ink shadow-sm transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-55"
                disabled={disabled}
                onClick={(event) => {
                  event.preventDefault();
                  hasSelectedAsset ? clearSelectedFile() : removeExistingFile();
                }}
                type="button"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </Tooltip>
          )}
          {showRemovalNotice && (
            <Tooltip content={displayMessages.undoRemoval}>
              <button
                aria-label={displayMessages.undoRemoval}
                className="absolute end-2 top-2 grid size-9 place-items-center rounded-md border border-border bg-white/95 text-brand-primary shadow-sm transition-colors hover:border-brand-secondary hover:bg-brand-secondary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-55"
                disabled={disabled}
                onClick={(event) => {
                  event.preventDefault();
                  restoreExistingFile();
                }}
                type="button"
              >
                <RotateCcw aria-hidden="true" className="size-4" />
              </button>
            </Tooltip>
          )}
        </div>
      ) : (
        <>
          <PickerSurface
            {...pickerSurfaceProps}
            className={joinClasses(
              "flex w-full min-h-40 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed bg-surface-muted px-5 py-6 text-center transition-colors",
              fieldError
                ? "border-red-400 bg-red-50/45"
                : "border-border hover:border-brand-secondary hover:bg-brand-secondary/5 focus-within:border-brand-secondary focus-within:bg-brand-secondary/5",
              disabled && "cursor-not-allowed opacity-55",
            )}
          >
            <span
              aria-hidden="true"
              className="mb-3 grid size-10 place-items-center rounded-full bg-brand-primary/10 text-brand-primary"
            >
              <Upload className="size-5" />
            </span>
            <span className="text-sm font-bold text-ink">
              {onChooseMedia
                ? (chooseMediaLabel ?? displayMessages.chooseMedia)
                : ariaLabel}
            </span>
            {helpText && (
              <span className="field-help mt-1 max-w-sm text-xs leading-5 text-slate-400">
                {helpText}
              </span>
            )}
          </PickerSurface>
          {displayedFile && (
            <div
              className={joinClasses(
                "gap-3 rounded-md border border-border bg-surface-muted p-3",
                selectedFile
                  ? "flex flex-col sm:flex-row sm:items-center"
                  : "flex items-center",
              )}
            >
              {canDisplayImage ? (
                <img
                  alt={
                    displayName
                      ? `${displayMessages.selectedImagePreview}: ${displayName}`
                      : displayMessages.selectedImagePreview
                  }
                  className={
                    selectedFile
                      ? `h-20 w-full rounded border border-border bg-white ${previewObjectFit} sm:h-24 sm:w-32 ${previewClassName}`
                      : `size-16 shrink-0 rounded border border-border bg-white ${previewObjectFit} sm:size-20 ${previewClassName}`
                  }
                  src={displayUrl}
                  onError={() => {
                    setFailedPreviewUrls((urls) =>
                      urls.includes(displayUrl) ? urls : [...urls, displayUrl],
                    );
                  }}
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex size-12 shrink-0 items-center justify-center rounded bg-white text-brand-secondary"
                >
                  {selectedFile ? (
                    <FileIcon className="size-6" />
                  ) : (
                    <ImageIcon className="size-6" />
                  )}
                </div>
              )}
              {hasSelectedAsset && (
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-bold text-ink">
                    {selectedMedia
                      ? displayMessages.selectedImagePreview
                      : displayMessages.newFile}
                  </p>
                  {displayName && (
                    <Tooltip content={displayName}>
                      <span className="block truncate text-muted" tabIndex={0}>
                        {displayName}
                      </span>
                    </Tooltip>
                  )}
                  {selectedFile && (
                    <p className="text-xs text-muted">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  )}
                </div>
              )}
              {hasSelectedAsset ? (
                <Button
                  disabled={disabled}
                  onClick={clearSelectedFile}
                  size="sm"
                  startIcon={<X className="size-4" />}
                  type="button"
                  variant="outline"
                >
                  {displayMessages.removeSelectedFile}
                </Button>
              ) : (
                <Button
                  className="ms-auto shrink-0"
                  disabled={disabled}
                  onClick={removeExistingFile}
                  size="sm"
                  startIcon={<X className="size-4" />}
                  type="button"
                  variant="outline"
                >
                  {displayMessages.removeExistingFile}
                </Button>
              )}
            </div>
          )}
          {showRemovalNotice && (
            <div className="flex flex-col gap-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 sm:flex-row sm:items-center">
              <p className="min-w-0 flex-1">
                {displayMessages.existingFileMarkedForRemoval}
              </p>
              <Button
                disabled={disabled}
                onClick={restoreExistingFile}
                size="sm"
                type="button"
                variant="outline"
              >
                {displayMessages.restoreExistingFile}
              </Button>
            </div>
          )}
        </>
      )}
      {localError && (
        <p className="text-xs font-medium text-red-600" role="alert">
          {localError}
        </p>
      )}
    </div>
  );
}

FilePickerControl.isFieldGroup = true;

/**
 * Controlled file field. `value` and `onChange` use
 * `{ file: File | null, removeExisting: boolean }`; the parent uploads later.
 */
export default function FileField({
  error,
  helpText,
  label,
  messages,
  required = false,
  ...pickerProps
}) {
  const hasExistingFile = Boolean(
    pickerProps.existingFile?.url ?? pickerProps.existingImageUrl,
  );
  const currentFile = pickerProps.value?.file ?? pickerProps.value?.media;
  const selectionLabel =
    currentFile || hasExistingFile
      ? (messages?.replaceFile ?? defaultMessages.replaceFile)
      : (messages?.selectFile ?? defaultMessages.selectFile);

  return (
    <Field error={error} id={pickerProps.id} label={label} required={required}>
      <FilePickerControl
        {...pickerProps}
        accept={pickerProps.accept}
        aria-label={selectionLabel}
        aria-invalid={error ? "true" : pickerProps["aria-invalid"]}
        helpText={helpText}
        messages={messages}
      />
    </Field>
  );
}
