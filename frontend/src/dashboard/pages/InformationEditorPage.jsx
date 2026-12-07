import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getApiError } from "../../api/httpClient";
import Button from "../../components/ui/Button";
import DatePicker from "../../components/ui/DatePicker";
import DropdownSelect from "../../components/ui/DropdownSelect";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Skeleton from "../../components/ui/Skeleton";
import Textarea from "../../components/ui/Textarea";
import { getInformation, informationPdfUrl, saveInformation } from "../../content/informationPageApi";
import { informationMessages } from "../../content/informationMessages";
import { localizedPath } from "../../lib/localizedPath";
import { brandingMessages } from "../branding/brandingMessages";
import EditorPage from "../components/editor/EditorPage";
import EditorSection from "../components/editor/EditorSection";
import EditorActions from "../components/editor/EditorActions";
import FileField from "../components/editor/FileField";
import LocalizedEditorFields from "../components/editor/LocalizedEditorFields";
import { contentLength } from "../components/editor/contentLength";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";
import MediaPickerDialog from "../media/MediaPickerDialog";

const languages = ["en", "fa", "ps"];
const blank = () => ({ status: "draft", translations: Object.fromEntries(languages.map((language) => [language, { title: "", description: "", caption: "" }])), start_date: "", end_date: "", legacy_report_year: null, media_id: null, image: null, pdf: null, has_pdf: false, remove_pdf: false });

export function InformationEditorSkeleton({ locale, type, isNew = false }) {
  const m = informationMessages[locale] ?? informationMessages.en;
  const field = () => <div className="space-y-2"><Skeleton className="h-4 w-28" /><Skeleton className="h-10 w-full" /></div>;
  return <EditorPage title={isNew ? m.addTitles[type] : m.editTitles[type]}><div aria-busy="true" role="status" className="space-y-5"><span className="sr-only">{m.loading}</span>
    <div className="grid items-start gap-4 lg:grid-cols-12">
      <section className="rounded-lg border border-border bg-white p-4 shadow-card sm:p-6 lg:col-span-8 xl:col-span-9"><div className="border-b border-border pb-4"><div className="flex justify-between gap-3"><div className="space-y-1"><Skeleton className="h-6 w-28" /><Skeleton className="h-5 w-64 max-w-full" /></div><Skeleton className="h-4 w-16" /></div><div className="mt-4 grid grid-cols-3 gap-2 rounded-md border border-border bg-surface-muted p-1">{languages.map((language) => <Skeleton key={language} className="h-10 w-full" />)}</div></div><div className="grid gap-4 pt-5 sm:grid-cols-2">{field()}{field()}{type === "reports" && <>{field()}{field()}</>}{type === "policies" && <div className="space-y-2 sm:col-span-2"><Skeleton className="h-4 w-28" /><Skeleton className="h-40 w-full" /></div>}</div></section>
      <EditorSection className="lg:col-span-4 xl:col-span-3 lg:self-start"><div className="space-y-2"><Skeleton className="h-4 w-28" /><Skeleton className="h-44 w-full" /></div></EditorSection>
    </div><div className="flex justify-end gap-2"><Skeleton className="h-10 w-20" /><Skeleton className="h-10 w-24" /></div></div></EditorPage>;
}

export default function InformationEditorPage({ locale, type, id }) {
  const m = informationMessages[locale] ?? informationMessages.en;
  const dir = locale === "en" ? "ltr" : "rtl";
  const navigate = useNavigate();
  const [values, setValues] = useState(blank);
  const [originalImage, setOriginalImage] = useState(null);
  const [imageSelection, setImageSelection] = useState({ file: null, media: null, removeExisting: false });
  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [picker, setPicker] = useState(false);
  const allowSavedNavigation = useUnsavedChangesWarning({ isDirty: dirty });
  const fields = type === "success-story" ? ["caption"] : type === "policies" ? ["title", "description"] : ["title"];
  const limits = { title: 160, description: 3000, caption: 120 };
  const listPath = localizedPath(locale, `dashboard/${type}`);
  useEffect(() => {
    if (!id) return undefined;
    const controller = new AbortController();
    getInformation(type, id, controller.signal).then((item) => {
      if (!controller.signal.aborted) {
        setValues({ ...blank(), ...item, start_date: item.start_date ?? "", end_date: item.end_date ?? "", translations: Object.fromEntries(languages.map((language) => [language, { ...blank().translations[language], ...item.translations?.[language] }])) });
        setOriginalImage(item.media_id && item.image ? { id: item.media_id, url: item.image } : null);
      }
    }).catch(() => { if (!controller.signal.aborted) setLoadError(true); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [type, id, attempt]);
  function update(key, value) { setValues((current) => ({ ...current, [key]: value })); setDirty(true); }
  function updateTranslation(language, field, value) { setValues((current) => ({ ...current, translations: { ...current.translations, [language]: { ...current.translations[language], [field]: value } } })); setDirty(true); }
  function changeImage(selection) {
    setImageSelection(selection);
    setValues((current) => ({ ...current, media_id: selection.media?.id ?? (selection.removeExisting ? null : originalImage?.id ?? null) }));
    setDirty(true);
  }
  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    for (const language of languages) {
      const translation = values.translations[language];
      if (language === "en" || fields.some((field) => contentLength(translation[field]) > 0)) {
        for (const field of fields) if (!contentLength(translation[field]) || contentLength(translation[field]) > limits[field]) nextErrors[`translations.${language}.${field}`] = m.validation;
      }
    }
    if (type === "success-story" && !values.media_id) nextErrors.media_id = m.validation;
    if (type === "reports" && !values.pdf && (!values.has_pdf || values.remove_pdf)) nextErrors.pdf = m.validation;
    if (values.pdf && (!values.pdf.name.toLowerCase().endsWith(".pdf") || values.pdf.size > 10 * 1024 * 1024)) nextErrors.pdf = m.invalidPdf;
    if (type === "reports" && values.start_date && values.end_date && values.end_date < values.start_date) nextErrors.end_date = m.dateOrder;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) { toast.error(m.validation); return; }
    const translations = Object.fromEntries(languages.map((language) => [language, Object.fromEntries(fields.map((field) => [field, values.translations[language][field]]))]));
    setSaving(true); setError("");
    try { await saveInformation(type, id, { ...values, translations }); setDirty(false); toast.success(m.saved); allowSavedNavigation(); navigate(listPath); }
    catch (exception) { const api = getApiError(exception); setErrors(Object.fromEntries(Object.keys(api.errors).map((key) => [key, key === "pdf" && values.pdf ? m.invalidPdf : key === "end_date" ? m.dateOrder : m.validation]))); setError(m.saveFailed); }
    finally { setSaving(false); }
  }
  if (loading) return <InformationEditorSkeleton locale={locale} type={type} />;
  if (loadError) return <EditorPage title={m[type]}><div role="alert">{m.failed} <Button onClick={() => { setLoadError(false); setLoading(true); setAttempt((n) => n + 1); }}>{m.retry}</Button></div></EditorPage>;
  const primaryField = type === "success-story" ? "caption" : "title";
  const fileMessages = brandingMessages[locale]?.fileField;
  return <EditorPage title={id ? m.editTitles[type] : m.addTitles[type]}>
    <form className="space-y-5" onSubmit={submit} noValidate>
      {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="grid items-start gap-4 lg:grid-cols-12">
        <LocalizedEditorFields className="lg:col-span-8 xl:col-span-9" dir={dir} tabLabel={m.translations} description={m.translationHelp} errorLocales={languages.filter((language) => Object.keys(errors).some((key) => key.startsWith(`translations.${language}.`)))} errorLabel={m.errorLanguage}>
          {({ locale: language, direction }) => <div className="grid gap-4 sm:grid-cols-2">
            <Field label={m[primaryField]} required={language === "en"} helpText={`${primaryField === "caption" ? `${m.captionHelp} ` : ""}${contentLength(values.translations[language][primaryField])} / ${limits[primaryField]}`} error={errors[`translations.${language}.${primaryField}`]}><Input dir={direction} value={values.translations[language][primaryField]} onChange={(event) => updateTranslation(language, primaryField, event.target.value)} /></Field>
            <Field label={m.status}><DropdownSelect dir={dir} value={values.status} onValueChange={(value) => update("status", value)} options={[{ value: "draft", label: m.draft }, { value: "published", label: m.published }]} /></Field>
            {type === "reports" && <><Field label={m.startDate} error={errors.start_date}><DatePicker locale={locale} dir={dir} value={values.start_date} onChange={(value) => update("start_date", value)} /></Field><Field label={m.endDate} error={errors.end_date}><DatePicker locale={locale} dir={dir} value={values.end_date} onChange={(value) => update("end_date", value)} /></Field>{values.legacy_report_year && !values.start_date && !values.end_date && <p className="text-xs text-muted sm:col-span-2">{m.legacyYear}: {values.legacy_report_year}</p>}</>}
            {type === "policies" && <div className="sm:col-span-2"><Field label={m.description} required={language === "en"} helpText={`${contentLength(values.translations[language].description)} / ${limits.description}`} error={errors[`translations.${language}.description`]}><Textarea dir={direction} rows={7} value={values.translations[language].description} onChange={(event) => updateTranslation(language, "description", event.target.value)} /></Field></div>}
          </div>}
        </LocalizedEditorFields>
        <EditorSection className="lg:col-span-4 xl:col-span-3 lg:self-start">
          {type === "success-story" ? <FileField label={m.image} required dir={dir} messages={fileMessages} chooseMediaLabel={m.chooseImage} previewAreaClassName="h-44" error={errors.media_id} onChooseMedia={() => setPicker(true)} existingImageUrl={originalImage?.url} value={imageSelection} onChange={changeImage} /> : <FileField label={m.pdf} required={type === "reports"} dir={dir} messages={{ ...fileMessages, selectFile: m.selectPdf, replaceFile: m.replacePdf }} helpText={m.pdfHelp} showFileNameOnly accept=".pdf,application/pdf" maxSizeBytes={10 * 1024 * 1024} previewAreaClassName="h-44" error={errors.pdf} existingFile={values.has_pdf && id ? { url: informationPdfUrl(type, id), name: values.pdf_name || m.pdf } : undefined} value={{ file: values.pdf, media: null, removeExisting: values.remove_pdf }} onChange={(selection) => { setValues((current) => ({ ...current, pdf: selection.file, remove_pdf: selection.removeExisting })); setDirty(true); }} />}
        </EditorSection>
      </div>
      <EditorActions onCancel={() => navigate(listPath)} cancelLabel={m.cancel} isSaving={saving} saveLabel={m.save} savingLabel={m.saving} />
    </form>
    {type === "success-story" && <MediaPickerDialog accept=".jpg,.jpeg,.png,.webp" maxSizeBytes={5 * 1024 * 1024} open={picker} onOpenChange={setPicker} locale={locale} dir={dir} usable={(item) => ["image/jpeg", "image/png", "image/webp"].includes(item.mime_type)} onSelect={(item) => { changeImage({ file: null, media: item, removeExisting: false }); setPicker(false); }} />}
  </EditorPage>;
}
