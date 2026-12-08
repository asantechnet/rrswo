import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, RefreshCw, Save } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { useAuth } from "../../auth/authContext";
import Button from "../../components/ui/Button";
import Skeleton from "../../components/ui/Skeleton";
import Switch from "../../components/ui/Switch";
import { saveWebsiteOptions } from "../../websiteOptions/websiteOptionsApi";
import { useWebsiteOptions } from "../../websiteOptions/websiteOptionsContext";
import { brandingMessages } from "../branding/brandingMessages";
import EditorPage from "../components/editor/EditorPage";
import EditorSection from "../components/editor/EditorSection";
import FileFieldController from "../components/editor/FileFieldController";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";
import MediaPickerDialog from "../media/MediaPickerDialog";
import { mediaMessages } from "../media/mediaMessages";
import { websiteOptionsMessages } from "../websiteOptions/websiteOptionsMessages";

const imageMaxSizeBytes = 5 * 1024 * 1024;
const emptyAssetValue = () => ({ file: null, media: null, removeExisting: false });
const formValues = (options) => ({ showDonateButton: options.showDonateButton, breadcrumbBackground: emptyAssetValue(), contactUsImage: emptyAssetValue() });

export function WebsiteOptionsLoading({ messages }) {
  return <EditorPage actions={<Skeleton className="h-10 w-44" />} description={messages.loading} title={messages.title}><div aria-busy="true" className="space-y-5" role="status"><section className="rounded-lg border border-border bg-white p-4 shadow-card sm:p-6"><div className="border-b border-border pb-4"><Skeleton className="h-5 w-40" /></div><div className="flex items-center justify-between gap-5 pt-5"><div className="space-y-2"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-48" /></div><Skeleton className="h-6 w-11 rounded-full" /></div></section><section className="rounded-lg border border-border bg-white p-4 shadow-card sm:p-6"><Skeleton className="h-5 w-44" /><Skeleton className="mt-2 h-4 w-full max-w-xl" /><div className="mt-5 grid gap-6 md:grid-cols-2"><Skeleton className="h-44 w-full" /><Skeleton className="h-44 w-full" /></div></section></div></EditorPage>;
}

function WebsiteOptionsLoadError({ messages, onRetry }) {
  return <EditorPage description={messages.description} title={messages.title}><section className="max-w-2xl rounded-lg border border-amber-300 bg-amber-50 p-5 text-amber-950 shadow-card"><div className="flex gap-3"><AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0" /><div><h2 className="font-heading font-extrabold">{messages.loadFailedTitle}</h2><p className="mt-2 text-sm leading-6">{messages.loadFailedDescription}</p><Button className="mt-4" onClick={() => { void onRetry(); }} startIcon={<RefreshCw className="size-4" />} variant="outline">{messages.retry}</Button></div></div></section></EditorPage>;
}

export default function WebsiteOptionsPage({ locale }) {
  const messages = websiteOptionsMessages[locale] ?? websiteOptionsMessages.en;
  const fileMessages = brandingMessages[locale]?.fileField ?? brandingMessages.en.fileField;
  const media = mediaMessages[locale] ?? mediaMessages.en;
  const { getApiError } = useAuth();
  const { websiteOptions, refreshWebsiteOptions, status, updateWebsiteOptions } = useWebsiteOptions();
  const schema = useMemo(() => z.object({ showDonateButton: z.boolean(), breadcrumbBackground: z.object({ file: z.instanceof(File).nullable(), media: z.any().nullable(), removeExisting: z.boolean() }), contactUsImage: z.object({ file: z.instanceof(File).nullable(), media: z.any().nullable(), removeExisting: z.boolean() }) }), []);
  const { control, handleSubmit, reset, setError, setValue, formState: { errors, isDirty, isSubmitting } } = useForm({ defaultValues: formValues(websiteOptions), resolver: zodResolver(schema) });
  const showDonateButton = useWatch({ control, name: "showDonateButton" });
  const [pickerTarget, setPickerTarget] = useState(null);
  useUnsavedChangesWarning({ isDirty, message: messages.unsaved });

  useEffect(() => { if (status === "ready" && !isDirty) reset(formValues(websiteOptions)); }, [websiteOptions, isDirty, reset, status]);

  async function onSubmit(values) {
    try {
      const savedOptions = await saveWebsiteOptions({
        showDonateButton: values.showDonateButton,
        breadcrumbBackgroundMediaId: values.breadcrumbBackground.media?.id ?? (values.breadcrumbBackground.removeExisting ? null : websiteOptions.breadcrumbBackgroundMediaId),
        contactUsMediaId: values.contactUsImage.media?.id ?? (values.contactUsImage.removeExisting ? null : websiteOptions.contactUsMediaId),
      });
      reset(formValues(updateWebsiteOptions(savedOptions)));
      toast.success(messages.saved);
    } catch (error) {
      const apiError = getApiError(error);
      const fields = { breadcrumb_background_media_id: "breadcrumbBackground", contact_us_media_id: "contactUsImage" };
      Object.entries(apiError.errors).forEach(([serverField]) => { if (fields[serverField]) setError(fields[serverField], { type: "server", message: fileMessages.fileTypeNotAllowed }); });
      toast.error(apiError.status === 422 ? messages.validationFailed : messages.saveFailed);
    }
  }

  if (status === "loading") return <WebsiteOptionsLoading messages={messages} />;
  if (status === "error") return <WebsiteOptionsLoadError messages={messages} onRetry={refreshWebsiteOptions} />;

  return <EditorPage actions={<Button disabled={!isDirty} form="website-options-form" isLoading={isSubmitting} loadingLabel={messages.saving} startIcon={<Save className="size-4" />} type="submit">{messages.save}</Button>} description={messages.description} title={messages.title}>
    <form className="space-y-5 sm:space-y-6" id="website-options-form" noValidate onSubmit={handleSubmit(onSubmit)}>
      {isDirty && <div className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950" role="status">{messages.unsaved}</div>}
      <EditorSection title={messages.displayTitle}><div className="flex items-center justify-between gap-5"><div><label className="text-sm font-bold text-ink" htmlFor="show-donate-button">{messages.showDonateButton}</label><p className="mt-1 text-xs leading-5 text-slate-400">{messages.donateHelp}</p></div><Switch id="show-donate-button" checked={showDonateButton} disabled={isSubmitting} onCheckedChange={(checked) => setValue("showDonateButton", checked, { shouldDirty: true })} /></div></EditorSection>
      <EditorSection description={messages.imagesDescription} title={messages.imagesTitle}><div className="grid gap-6 md:grid-cols-2"><FileFieldController accept=".jpg,.jpeg,.png,.webp" chooseMediaLabel={media.select} control={control} disabled={isSubmitting} existingFile={websiteOptions.hasBreadcrumbBackground ? { name: fileMessages.existingFile, url: websiteOptions.breadcrumbBackgroundUrl } : undefined} helpText={messages.breadcrumbBackgroundHelp} label={messages.breadcrumbBackground} maxSizeBytes={imageMaxSizeBytes} messages={fileMessages} name="breadcrumbBackground" onChooseMedia={() => setPickerTarget("breadcrumbBackground")} previewAreaClassName="h-44" /><FileFieldController accept=".jpg,.jpeg,.png,.webp" chooseMediaLabel={media.select} control={control} disabled={isSubmitting} existingFile={websiteOptions.hasContactUsImage ? { name: fileMessages.existingFile, url: websiteOptions.contactUsImageUrl } : undefined} helpText={messages.contactUsImageHelp} label={messages.contactUsImage} maxSizeBytes={imageMaxSizeBytes} messages={fileMessages} name="contactUsImage" onChooseMedia={() => setPickerTarget("contactUsImage")} previewAreaClassName="h-44" /></div>{(errors.breadcrumbBackground || errors.contactUsImage) && <p className="mt-4 text-xs font-medium text-red-600" role="alert">{messages.validationFailed}</p>}</EditorSection>
    </form>
    <MediaPickerDialog accept=".jpg,.jpeg,.png,.webp" dir={locale === "en" ? "ltr" : "rtl"} locale={locale} maxSizeBytes={imageMaxSizeBytes} onOpenChange={(open) => { if (!open) setPickerTarget(null); }} onSelect={(item) => setValue(pickerTarget, { file: null, media: item, removeExisting: false }, { shouldDirty: true, shouldValidate: true })} open={Boolean(pickerTarget)} usable={(item) => ["image/jpeg", "image/png", "image/webp"].includes(item.mime_type) && item.file_size <= imageMaxSizeBytes} />
  </EditorPage>;
}
