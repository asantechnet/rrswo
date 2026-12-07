import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, RefreshCw, Save } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { saveBranding } from "../../branding/brandingApi";
import { useBranding } from "../../branding/brandingContext";
import { isHexColor } from "../../branding/brandingDefaults";
import { useAuth } from "../../auth/authContext";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Skeleton from "../../components/ui/Skeleton";
import Switch from "../../components/ui/Switch";
import EditorPage from "../components/editor/EditorPage";
import EditorSection from "../components/editor/EditorSection";
import FileFieldController from "../components/editor/FileFieldController";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";
import { brandingMessages } from "../branding/brandingMessages";
import MediaPickerDialog from "../media/MediaPickerDialog";
import { mediaMessages } from "../media/mediaMessages";

const logoMaxSizeBytes = 2 * 1024 * 1024;
const faviconMaxSizeBytes = 1024 * 1024;

function emptyAssetValue() {
  return { file: null, media: null, removeExisting: false };
}

function formValues(branding) {
  return {
    primaryColor: branding.primaryColor,
    secondaryColor: branding.secondaryColor,
    showDonateButton: branding.showDonateButton,
    darkLogo: emptyAssetValue(),
    whiteLogo: emptyAssetValue(),
    favicon: emptyAssetValue(),
  };
}

function interpolate(template, values) {
  return template.replace(/{{(\w+)}}/g, (_, key) => values[key] ?? "");
}

function ColorField({ error, label, messages, name, register, setValue, value }) {
  const validColor = isHexColor(value);
  const pickerValue = validColor ? value : "#000000";
  const inputId = `${name}-hex`;

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-ink" htmlFor={inputId}>
        {label}
      </label>
      <div className="flex gap-3" dir="ltr">
        <input
          aria-label={interpolate(messages.colorPicker, { label })}
          className="size-11 shrink-0 cursor-pointer rounded-md border border-border bg-white p-1 outline-none transition focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
          onChange={(event) => setValue(name, event.target.value, { shouldDirty: true, shouldValidate: true })}
          type="color"
          value={pickerValue}
        />
        <div className="relative min-w-0 flex-1">
          <Input
            aria-describedby={`${inputId}-help${error ? ` ${inputId}-error` : ""}`}
            autoComplete="off"
            error={Boolean(error)}
            id={inputId}
            inputMode="text"
            maxLength={7}
            placeholder="#0e2366"
            spellCheck="false"
            {...register(name)}
          />
          <span
            aria-label={messages.colorPreview}
            className="absolute end-3 top-1/2 size-5 -translate-y-1/2 rounded-full border border-ink/10 shadow-sm"
            role="img"
            style={{ backgroundColor: validColor ? value : "transparent" }}
          />
        </div>
      </div>
      <p className="text-xs leading-5 text-slate-400" id={`${inputId}-help`}>
        {messages.hexHelp}
      </p>
      {error && <p className="text-xs font-medium text-red-600" id={`${inputId}-error`} role="alert">{error}</p>}
    </div>
  );
}

export function BrandingSettingsLoading({ messages }) {
  return (
    <EditorPage description={messages.loading} title={messages.title}>
      <div aria-busy="true" className="space-y-5" role="status">
        <section className="rounded-lg border border-border bg-white p-4 shadow-card sm:p-6">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="mt-2 h-4 w-full max-w-xl" />
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        </section>
        <section className="rounded-lg border border-border bg-white p-4 shadow-card sm:p-6">
          <div className="border-b border-border pb-4"><Skeleton className="h-5 w-36" /></div>
          <div className="flex items-center justify-between gap-5 pt-5"><div className="space-y-2"><Skeleton className="h-4 w-36" /><Skeleton className="h-3 w-40" /></div><Skeleton className="h-6 w-11 rounded-full" /></div>
        </section>
        <section className="rounded-lg border border-border bg-white p-4 shadow-card sm:p-6">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="mt-2 h-4 w-full max-w-xl" />
          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </section>
      </div>
    </EditorPage>
  );
}

function BrandingLoadError({ messages, onRetry }) {
  return (
    <EditorPage description={messages.description} title={messages.title}>
      <section className="max-w-2xl rounded-lg border border-amber-300 bg-amber-50 p-5 text-amber-950 shadow-card">
        <div className="flex gap-3">
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <div>
            <h2 className="font-heading font-extrabold">{messages.loadFailedTitle}</h2>
            <p className="mt-2 text-sm leading-6">{messages.loadFailedDescription}</p>
            <Button className="mt-4" onClick={() => { void onRetry(); }} startIcon={<RefreshCw className="size-4" />} variant="outline">
              {messages.retry}
            </Button>
          </div>
        </div>
      </section>
    </EditorPage>
  );
}

export default function BrandingSettingsPage({ locale }) {
  const messages = brandingMessages[locale] ?? brandingMessages.en;
  const { branding, refreshBranding, status, updateBranding } = useBranding();
  const { getApiError } = useAuth();
  const schema = useMemo(() => z.object({
    primaryColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, messages.hexInvalid),
    secondaryColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, messages.hexInvalid),
    showDonateButton: z.boolean(),
    darkLogo: z.object({ file: z.instanceof(File).nullable(), media: z.any().nullable(), removeExisting: z.boolean() }),
    whiteLogo: z.object({ file: z.instanceof(File).nullable(), media: z.any().nullable(), removeExisting: z.boolean() }),
    favicon: z.object({ file: z.instanceof(File).nullable(), media: z.any().nullable(), removeExisting: z.boolean() }),
  }), [messages.hexInvalid]);
  const {
    control,
    handleSubmit,
    register,
    reset,
    setError,
    setValue,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    defaultValues: formValues(branding),
    resolver: zodResolver(schema),
  });
  const primaryColor = useWatch({ control, name: "primaryColor" });
  const secondaryColor = useWatch({ control, name: "secondaryColor" });
  const showDonateButton = useWatch({ control, name: "showDonateButton" });
  const [pickerTarget, setPickerTarget] = useState(null);
  const media = mediaMessages[locale] ?? mediaMessages.en;

  useUnsavedChangesWarning({ isDirty, message: messages.unsaved });

  useEffect(() => {
    if (status === "ready" && !isDirty) {
      reset(formValues(branding));
    }
  }, [branding, isDirty, reset, status]);

  async function onSubmit(values) {
    try {
      const savedSettings = await saveBranding({
        darkLogo: values.darkLogo.file,
        darkLogoMediaId: values.darkLogo.media?.id,
        favicon: values.favicon.file,
        faviconMediaId: values.favicon.media?.id,
        primaryColor: values.primaryColor.trim(),
        removeDarkLogo: values.darkLogo.removeExisting,
        removeFavicon: values.favicon.removeExisting,
        removeWhiteLogo: values.whiteLogo.removeExisting,
        secondaryColor: values.secondaryColor.trim(),
        showDonateButton: values.showDonateButton,
        whiteLogo: values.whiteLogo.file,
        whiteLogoMediaId: values.whiteLogo.media?.id,
      });
      const savedBranding = updateBranding(savedSettings);
      reset(formValues(savedBranding));
      toast.success(messages.saved);
    } catch (error) {
      const apiError = getApiError(error);
      const fieldMap = {
        primary_color: "primaryColor",
        secondary_color: "secondaryColor",
        dark_logo: "darkLogo",
        white_logo: "whiteLogo",
        favicon: "favicon",
      };

      Object.entries(apiError.errors).forEach(([serverField]) => {
        const field = fieldMap[serverField];
        if (!field) return;
        setError(field, {
          message: serverField.endsWith("color") ? messages.hexInvalid : messages.fileField.fileTypeNotAllowed,
          type: "server",
        });
      });

      toast.error(
        apiError.code === "BRANDING_ASSET_STORAGE_FAILED"
          ? messages.storageFailed
          : apiError.status === 422
            ? messages.validationFailed
            : messages.saveFailed,
      );
    }
  }

  if (status === "loading") return <BrandingSettingsLoading messages={messages} />;
  if (status === "error") return <BrandingLoadError messages={messages} onRetry={refreshBranding} />;

  return (
    <EditorPage
      actions={
        <Button
          disabled={!isDirty}
          form="branding-settings-form"
          isLoading={isSubmitting}
          loadingLabel={messages.saving}
          startIcon={<Save className="size-4" />}
          type="submit"
        >
          {messages.save}
        </Button>
      }
      description={messages.description}
      title={messages.title}
    >
      <form className="space-y-5 sm:space-y-6" id="branding-settings-form" noValidate onSubmit={handleSubmit(onSubmit)}>
        {isDirty && (
          <div className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950" role="status">
            {messages.unsaved}
          </div>
        )}

        <EditorSection description={messages.colorsDescription} title={messages.colorsTitle}>
          <div className="grid gap-5 md:grid-cols-2">
            <ColorField error={errors.primaryColor?.message} label={messages.primaryColor} messages={messages} name="primaryColor" register={register} setValue={setValue} value={primaryColor} />
            <ColorField error={errors.secondaryColor?.message} label={messages.secondaryColor} messages={messages} name="secondaryColor" register={register} setValue={setValue} value={secondaryColor} />
          </div>
        </EditorSection>

        <EditorSection title={messages.websiteOptions}>
          <div className="flex items-center justify-between gap-5">
            <div><label className="text-sm font-bold text-ink" htmlFor="show-donate-button">{messages.showDonateButton}</label><p className="mt-1 text-xs leading-5 text-slate-400">{messages.donateHelp}</p></div>
            <Switch id="show-donate-button" checked={showDonateButton} disabled={isSubmitting} onCheckedChange={(checked) => setValue("showDonateButton", checked, { shouldDirty: true })} />
          </div>
        </EditorSection>

        <EditorSection description={messages.assetsDescription} title={messages.assetsTitle}>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-3">
              <FileFieldController
                accept=".jpg,.jpeg,.png,.webp"
                control={control}
                disabled={isSubmitting}
                existingFile={branding.hasDarkLogo ? { name: messages.fileField.existingFile, url: branding.darkLogoUrl } : undefined}
                helpText={messages.darkLogoHelp}
                label={messages.darkLogo}
                maxSizeBytes={logoMaxSizeBytes}
                messages={messages.fileField}
                name="darkLogo"
                chooseMediaLabel={media.select}
                onChooseMedia={() => setPickerTarget("darkLogo")}
                variant="compactPreview"
                previewClassName="bg-white p-1"
                previewObjectFit="object-contain"
              />
            </div>
            <div className="space-y-3">
              <FileFieldController
                accept=".jpg,.jpeg,.png,.webp"
                control={control}
                disabled={isSubmitting}
                existingFile={branding.hasWhiteLogo ? { name: messages.fileField.existingFile, url: branding.whiteLogoUrl } : undefined}
                helpText={messages.whiteLogoHelp}
                label={messages.whiteLogo}
                maxSizeBytes={logoMaxSizeBytes}
                messages={messages.fileField}
                name="whiteLogo"
                chooseMediaLabel={media.select}
                onChooseMedia={() => setPickerTarget("whiteLogo")}
                variant="compactPreview"
                previewClassName="bg-brand-primary p-1"
                previewObjectFit="object-contain"
              />
            </div>
            <div className="space-y-3">
              <FileFieldController
                accept=".png,.ico"
                control={control}
                disabled={isSubmitting}
                existingFile={branding.hasFavicon ? { name: messages.fileField.existingFile, url: branding.faviconUrl } : undefined}
                helpText={messages.faviconHelp}
                label={messages.favicon}
                maxSizeBytes={faviconMaxSizeBytes}
                messages={messages.fileField}
                name="favicon"
                chooseMediaLabel={media.select}
                onChooseMedia={() => setPickerTarget("favicon")}
                variant="compactPreview"
                previewClassName="bg-white p-1"
                previewObjectFit="object-contain"
              />
            </div>
          </div>
        </EditorSection>
      </form>
      <MediaPickerDialog
        accept={pickerTarget === "favicon" ? ".png,.ico" : ".jpg,.jpeg,.png,.webp"}
        dir={locale === "en" ? "ltr" : "rtl"}
        locale={locale}
        maxSizeBytes={pickerTarget === "favicon" ? faviconMaxSizeBytes : logoMaxSizeBytes}
        onOpenChange={(open) => { if (!open) setPickerTarget(null); }}
        onSelect={(item) => setValue(pickerTarget, { file: null, media: item, removeExisting: false }, { shouldDirty: true, shouldValidate: true })}
        open={Boolean(pickerTarget)}
        usable={(item) => pickerTarget === "favicon"
          ? ["image/png", "image/x-icon", "image/vnd.microsoft.icon"].includes(item.mime_type) && item.file_size <= faviconMaxSizeBytes
          : ["image/jpeg", "image/png", "image/webp"].includes(item.mime_type) && item.file_size <= logoMaxSizeBytes}
      />
    </EditorPage>
  );
}
