import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getApiError } from "../../api/httpClient";
import Button from "../../components/ui/Button";
import DatePicker from "../../components/ui/DatePicker";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Skeleton from "../../components/ui/Skeleton";
import Textarea from "../../components/ui/Textarea";
import { getVacancy, saveVacancy } from "../../content/vacancyApi";
import { localizedPath } from "../../lib/localizedPath";
import { blogEditorToolbar } from "../blog/blogMessages";
import EditorActions from "../components/editor/EditorActions";
import EditorPage from "../components/editor/EditorPage";
import LocalizedEditorFields from "../components/editor/LocalizedEditorFields";
import RichTextField from "../components/editor/RichTextField";
import { editorLocales } from "../components/editor/editorLocales";
import { emptyRichTextDocument } from "../components/editor/richTextValue";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";
import { jobMessages } from "./jobMessages";

const languages = ["en", "fa", "ps"];
const emptyEntry = () => ({ title: "", summary: "", description: structuredClone(emptyRichTextDocument), department: "", employment_type: "", location: "" });
const blank = () => ({ closing_date: "", translations: Object.fromEntries(languages.map((lang) => [lang, emptyEntry()])) });

export function JobEditorSkeleton({ m, dir, isNew = false }) {
  const field = (key) => <div key={key} className="space-y-2"><Skeleton className="h-4 w-28" /><Skeleton className="h-10 w-full" /></div>;
  return <EditorPage title={isNew ? m.create : m.edit} description={m.note}>
    <div role="status" aria-busy="true" className="space-y-5"><span className="sr-only">{m.loading}</span>
      <section dir={dir} className="w-full min-w-0 max-w-full rounded-lg border border-border bg-white p-4 shadow-card sm:p-6">
        <div className="border-b border-border pb-4"><div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><div className="space-y-1"><Skeleton className="h-6 w-28" /><Skeleton className="h-5 w-64 max-w-full" /></div><Skeleton className="h-4 w-16" /></div><div className="mt-4 grid grid-cols-3 rounded-md border border-border bg-surface-muted p-1">{[0,1,2].map((n) => <div className="grid min-h-10 place-items-center px-2" key={n}><Skeleton className="h-4 w-16 max-w-full" /></div>)}</div></div>
        <div className="space-y-4 pt-5"><div className="grid gap-4 sm:grid-cols-2">{[0,1].map(field)}</div><div className="grid gap-4 sm:grid-cols-3">{[2,3,4].map(field)}</div><div className="space-y-2"><Skeleton className="h-4 w-28" /><Skeleton className="h-[88px] w-full" /></div><div className="space-y-2"><Skeleton className="h-4 w-28" /><div className="overflow-hidden rounded-md border border-border"><div className="flex flex-wrap items-center gap-0.5 border-b border-border bg-surface-muted px-2 py-1.5">{["b","b","b","s","b","b","b","b","b","b","s","b","b","b","s","b","b"].map((item, n) => item === "s" ? <span aria-hidden="true" key={n} className="mx-1 h-5 w-px bg-border" /> : <span key={n} className="grid size-8 place-items-center"><Skeleton className="size-4" /></span>)}</div><div className="h-40 bg-white p-3"><Skeleton className="h-4 w-2/3" /></div></div></div></div>
      </section><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="min-h-5" /><div className="flex flex-wrap gap-2"><Skeleton className="h-10 w-20" /><Skeleton className="h-10 w-20" /><Skeleton className="h-10 w-28" /></div></div>
    </div>
  </EditorPage>;
}

export default function JobEditorPage({ locale, id }) {
  const m = jobMessages[locale] ?? jobMessages.en;
  const dir = locale === "en" ? "ltr" : "rtl";
  const navigate = useNavigate();
  const [values, setValues] = useState(blank); const [status, setStatus] = useState("draft");
  const [loading, setLoading] = useState(!!id); const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false); const [errors, setErrors] = useState({}); const [dirty, setDirty] = useState(false);
  const discard = { en: "Discard unsaved changes?", fa: "تغییرات ذخیره‌نشده کنار گذاشته شوند؟", ps: "ناخوندي بدلونونه پرېښودل شي؟" };
  const allowSavedNavigation = useUnsavedChangesWarning({ isDirty: dirty, message: discard[locale] ?? discard.en });
  useEffect(() => {
    if (!id) return undefined;
    let active = true;
    getVacancy(id).then((job) => {
      if (!active) return;
      setValues({ closing_date: job.closing_date || "", translations: Object.fromEntries(languages.map((lang) => [lang, { ...emptyEntry(), ...Object.fromEntries(Object.entries(job.translations?.[lang] || {}).filter(([, value]) => value != null)) }])) });
      setStatus(job.status);
    }).catch(() => { if (active) setLoadError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);
  const setEntry = (lang, field, value) => { setDirty(true); setValues((current) => ({ ...current, translations: { ...current.translations, [lang]: { ...current.translations[lang], [field]: value } } })); };
  async function submit(nextStatus) {
    if (!values.translations.en.title.trim()) { setErrors({ "translations.en.title": [m.titleRequired] }); toast.error(m.titleRequired); return; }
    setSaving(true); setErrors({});
    try {
      const job = await saveVacancy(id, { ...values, closing_date: values.closing_date || null, status: nextStatus });
      setStatus(job.status); setDirty(false); toast.success(m.saved);
      if (!id) { allowSavedNavigation(); navigate(localizedPath(locale, `dashboard/jobs/${job.id}/edit`), { replace: true }); }
    } catch (error) {
      const api = getApiError(error); setErrors(api.errors || {}); toast.error(api.status === 422 ? m.invalid : m.saveFailed);
    } finally { setSaving(false); }
  }
  const fieldError = (key) => errors[key] ? (key === "translations.en.title" ? m.titleRequired : m.invalid) : undefined;
  if (loading) return <JobEditorSkeleton m={m} dir={dir} />;
  if (loadError) return <EditorPage title={m.edit}><p role="alert">{m.failed}</p><Button onClick={() => navigate(localizedPath(locale, "dashboard/jobs"))}>{m.cancel}</Button></EditorPage>;
  return <EditorPage title={id ? m.edit : m.create} description={m.note}>
    <form className="space-y-5" noValidate onSubmit={(e) => { e.preventDefault(); void submit(status); }}>
      <LocalizedEditorFields dir={dir} locales={editorLocales.map((item, index) => ({ ...item, label: m.languages[index] }))} tabLabel={m.translations} description={m.translationNote} errorLocales={languages.filter((lang) => Object.keys(errors).some((key) => key.startsWith(`translations.${lang}.`)))} errorLabel={m.invalid}>
        {({ locale: lang, direction }) => <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">{[["title", m.titleField], ["department", m.department]].map(([key, label]) => <Field required key={key} label={label} error={fieldError(`translations.${lang}.${key}`)}><Input dir={direction} value={values.translations[lang][key]} onChange={(e) => setEntry(lang, key, e.target.value)} /></Field>)}</div>
          <div className="grid gap-4 sm:grid-cols-3">{[["employment_type", m.type], ["location", m.location]].map(([key, label]) => <Field required key={key} label={label} error={fieldError(`translations.${lang}.${key}`)}><Input dir={direction} value={values.translations[lang][key]} onChange={(e) => setEntry(lang, key, e.target.value)} /></Field>)}<Field required label={m.date} error={fieldError("closing_date")}><DatePicker locale={locale} dir={dir} value={values.closing_date} onChange={(value) => { setDirty(true); setValues((current) => ({ ...current, closing_date: value })); }} /></Field></div>
          <Field required label={m.summary} error={fieldError(`translations.${lang}.summary`)}><Textarea dir={direction} rows={3} value={values.translations[lang].summary} onChange={(e) => setEntry(lang, "summary", e.target.value)} /></Field>
          <RichTextField required id={`vacancy-description-${lang}`} label={m.body} ariaLabel={m.body} error={fieldError(`translations.${lang}.description`)} labels={blogEditorToolbar[locale]} dir={direction} value={values.translations[lang].description} onChange={(value) => setEntry(lang, "description", value)} />
        </div>}
      </LocalizedEditorFields>
      <EditorActions cancelLabel={m.cancel} onCancel={() => navigate(localizedPath(locale, "dashboard/jobs"))} isSaving={saving} savingLabel={m.saving} saveLabel={status === "published" ? m.saveChanges : m.saveDraft} draftAction={status === "published" ? { label: m.saveDraft, onClick: () => void submit("draft") } : null} publishAction={{ label: m.publish, onClick: () => void submit("published") }} />
    </form>
  </EditorPage>;
}
