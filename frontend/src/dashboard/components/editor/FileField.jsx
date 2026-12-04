import { useEffect, useId, useMemo, useState } from "react";
import { FileIcon, ImageIcon, X } from "lucide-react";
import Button from "../../../components/ui/Button";
import Field from "../../../components/ui/Field";
import { fieldControlClassName } from "../../../components/ui/fieldStyles";

const defaultMessages = {
  existingFile: "Existing file",
  existingFileMarkedForRemoval: "The existing file will be removed when this form is saved.",
  fileTooLarge: "This file is too large.",
  fileTypeNotAllowed: "This file type is not allowed.",
  newFile: "New file selected",
  removeExistingFile: "Remove existing file",
  removeSelectedFile: "Remove selected file",
  replaceFile: "Replace file",
  restoreExistingFile: "Keep existing file",
  selectedImagePreview: "Selected image preview",
  selectFile: "Select file",
};

function joinClasses(...classes) {
  return classes.filter(Boolean).join(" ");
}

function isImageFile(file) {
  return Boolean(file?.type?.startsWith("image/"));
}

function isImageUrl(url) {
  return /\.(avif|gif|jpe?g|png|svg|webp)(?:$|[?#])/i.test(url ?? "");
}

function matchesAcceptedType(file, accept) {
  if (!accept) return true;
  const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;

  return accept.split(",").some((rawRule) => {
    const rule = rawRule.trim().toLowerCase();
    if (!rule) return false;
    if (rule.startsWith(".")) return rule === extension;
    if (rule.endsWith("/*")) return file.type.toLowerCase().startsWith(rule.slice(0, -1));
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
  id,
  labelId,
  maxSizeBytes,
  messages,
  onBlur,
  onChange,
  required,
  value,
}) {
  const generatedId = useId();
  const inputId = `${id ?? `file-input-${generatedId}`}-input`;
  const [localError, setLocalError] = useState("");
  const selectedFile = value?.file instanceof File ? value.file : null;
  const visibleExistingFile = existingFile ?? (existingImageUrl ? { url: existingImageUrl } : null);
  const showExistingFile = Boolean(visibleExistingFile?.url) && !value?.removeExisting && !selectedFile;
  const showRemovalNotice = Boolean(visibleExistingFile?.url) && Boolean(value?.removeExisting) && !selectedFile;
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
    changeValue({ file, removeExisting: false });
  };

  const clearSelectedFile = () => {
    setLocalError("");
    changeValue({ file: null, removeExisting: Boolean(value?.removeExisting) });
  };

  const removeExistingFile = () => {
    setLocalError("");
    changeValue({ file: null, removeExisting: true });
  };

  const restoreExistingFile = () => {
    setLocalError("");
    changeValue({ file: null, removeExisting: false });
  };

  const displayedFile = selectedFile ?? (showExistingFile ? visibleExistingFile : null);
  const displayedImage = selectedFile
    ? isImageFile(selectedFile)
    : showExistingFile && (visibleExistingFile?.isImage || isImageUrl(visibleExistingFile?.url));
  const displayUrl = selectedFile ? selectedPreviewUrl : visibleExistingFile?.url;
  const displayName = selectedFile?.name ?? visibleExistingFile?.name;

  return (
    <div
      aria-describedby={ariaDescribedBy}
      aria-invalid={fieldError ? "true" : undefined}
      aria-labelledby={labelId}
      className={joinClasses("space-y-3", className)}
      dir={dir}
      role="group"
    >
      <input
        accept={accept}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        className={fieldControlClassName({
          error: Boolean(fieldError),
          extra: "block min-h-10 w-full cursor-pointer px-3 py-1.5 text-sm file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-brand-primary file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white hover:file:bg-[#0a1a50] disabled:cursor-not-allowed",
        })}
        disabled={disabled}
        id={inputId}
        onBlur={onBlur}
        onChange={handleFileChange}
        onClick={(event) => {
          event.currentTarget.value = "";
        }}
        required={required}
        type="file"
      />
      {displayedFile && (
        <div className="flex flex-col gap-3 rounded-md border border-border bg-surface-muted/45 p-3 sm:flex-row sm:items-center">
          {displayedImage && displayUrl ? (
            <img
              alt={displayName ? `${displayMessages.selectedImagePreview}: ${displayName}` : displayMessages.selectedImagePreview}
              className="h-24 w-full rounded border border-border bg-white object-cover sm:w-32"
              src={displayUrl}
            />
          ) : (
            <div aria-hidden="true" className="flex size-12 items-center justify-center rounded bg-white text-brand-secondary">
              {selectedFile ? <FileIcon className="size-6" /> : <ImageIcon className="size-6" />}
            </div>
          )}
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-bold text-ink">{selectedFile ? displayMessages.newFile : displayMessages.existingFile}</p>
            {displayName && <p className="truncate text-muted">{displayName}</p>}
            {selectedFile && <p className="text-xs text-muted">{formatFileSize(selectedFile.size)}</p>}
          </div>
          {selectedFile ? (
            <Button disabled={disabled} onClick={clearSelectedFile} size="sm" startIcon={<X className="size-4" />} type="button" variant="outline">
              {displayMessages.removeSelectedFile}
            </Button>
          ) : (
            <Button disabled={disabled} onClick={removeExistingFile} size="sm" startIcon={<X className="size-4" />} type="button" variant="outline">
              {displayMessages.removeExistingFile}
            </Button>
          )}
        </div>
      )}
      {showRemovalNotice && (
        <div className="flex flex-col gap-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 sm:flex-row sm:items-center">
          <p className="min-w-0 flex-1">{displayMessages.existingFileMarkedForRemoval}</p>
          <Button disabled={disabled} onClick={restoreExistingFile} size="sm" type="button" variant="outline">
            {displayMessages.restoreExistingFile}
          </Button>
        </div>
      )}
      {localError && <p className="text-xs font-medium text-red-600" role="alert">{localError}</p>}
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
  const hasExistingFile = Boolean(pickerProps.existingFile?.url ?? pickerProps.existingImageUrl);
  const currentFile = pickerProps.value?.file;
  const selectionLabel = currentFile || hasExistingFile ? messages?.replaceFile ?? defaultMessages.replaceFile : messages?.selectFile ?? defaultMessages.selectFile;

  return (
    <Field error={error} helpText={helpText} id={pickerProps.id} label={label} required={required}>
      <FilePickerControl
        {...pickerProps}
        accept={pickerProps.accept}
        aria-label={selectionLabel}
        aria-invalid={error ? "true" : pickerProps["aria-invalid"]}
        messages={messages}
      />
    </Field>
  );
}
