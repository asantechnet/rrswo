import { contentLength } from "../components/editor/contentLength";
import { heroMessages } from "../../content/homeHeroMessages";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getApiError } from "../../api/httpClient";
import { serviceIcons, serviceIconLabels } from "../../components/services/serviceIcons";
import { serviceIconNames } from "../../components/services/serviceIconNames";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import IconPicker from "../../components/ui/IconPicker";
import Input from "../../components/ui/Input";
import Skeleton from "../../components/ui/Skeleton";
import Textarea from "../../components/ui/Textarea";
import { getService, saveService } from "../../content/servicesApi";
import { localizedPath } from "../../lib/localizedPath";
import EditorPage from "../components/editor/EditorPage";
import EditorActions from "../components/editor/EditorActions";
import LocalizedEditorFields from "../components/editor/LocalizedEditorFields";
import { editorLocales } from "../components/editor/editorLocales";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";
import { serviceMessages } from "./serviceMessages";

const emptyTranslation = () => ({ title: "", description: "", focus: "" });
const emptyForm = () => ({ icon: "education", translations: { en: emptyTranslation(), fa: emptyTranslation(), ps: emptyTranslation() } });

export function ServiceEditorSkeleton({ m, dir, isNew = false }) {
  const field = (height = "h-10") => <div className="space-y-2"><Skeleton className="h-4 w-28" /><Skeleton className={`${height} w-full`} /></div>;
  return <EditorPage title={isNew ? m.create : m.edit} description={m.editorDescription}>
    <div aria-busy="true" className="space-y-5" role="status"><span className="sr-only">{m.loading}</span>
      <section className="w-full min-w-0 max-w-full rounded-lg border border-border bg-white p-4 shadow-card sm:p-6" dir={dir}>
        <div className="border-b border-border pb-4"><div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><div className="space-y-1"><Skeleton className="h-6 w-28" /><Skeleton className="h-5 w-64 max-w-full" /></div><Skeleton className="h-4 w-16" /></div>
          <div className="mt-4 grid grid-cols-3 rounded-md border border-border bg-surface-muted p-1">{[0, 1, 2].map((index) => <div className="grid min-h-10 place-items-center px-2" key={index}><Skeleton className="h-4 w-16 max-w-full" /></div>)}</div>
        </div>
        <div className="grid grid-cols-1 gap-4 pt-5 sm:grid-cols-12"><div className="sm:col-span-6">{field()}</div><div className="sm:col-span-6">{field()}</div><div className="sm:col-span-12">{field("h-28")}</div><div className="sm:col-span-12">{field("h-28")}</div></div>
      </section>
      <div className="flex justify-end gap-2"><Skeleton className="h-10 w-20" /><Skeleton className="h-10 w-28" /></div>
    </div>
  </EditorPage>;
}

export default function ServiceEditorPage({ locale, id }) {
  const m = serviceMessages[locale] ?? serviceMessages.en;
  const lengthMessages = heroMessages[locale] ?? heroMessages.en;
  const limits = { title: 60, description: 180, focus: 120 };
  const dir = locale === "en" ? "ltr" : "rtl";
  const navigate = useNavigate();
  const [values, setValues] = useState(emptyForm);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const allowSavedNavigation = useUnsavedChangesWarning({ isDirty: dirty });
  useEffect(() => {
    if (!id) return undefined;
    const controller = new AbortController();
    queueMicrotask(() => { if (!controller.signal.aborted) { setLoading(true); setError(""); } });
    getService(id, controller.signal).then((item) => {
      if (!controller.signal.aborted) setValues({ icon: item.icon, translations: Object.fromEntries(["en", "fa", "ps"].map((lang) => [lang, { ...emptyTranslation(), ...item.translations?.[lang] }])) });
    }).catch((e) => { if (!controller.signal.aborted) setError(getApiError(e).message || m.failed); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, m.failed, attempt]);
  function update(key, value) { setValues((current) => ({ ...current, [key]: value })); setDirty(true); }
  function updateTranslation(lang, key, value) { setValues((current) => ({ ...current, translations: { ...current.translations, [lang]: { ...current.translations[lang], [key]: value } } })); setDirty(true); }
  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    for (const lang of ["en", "fa", "ps"]) {
      const entry = values.translations[lang];
      if (lang === "en" || Object.values(entry).some((value) => value.trim())) {
        for (const field of ["title", "description", "focus"]) {
          if (!entry[field].trim()) nextErrors[`translations.${lang}.${field}`] = m.validation;
          else if (contentLength(entry[field]) > limits[field]) nextErrors[`translations.${lang}.${field}`] = lengthMessages.tooLong;
        }
      }
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) { toast.error(m.validation); return; }
    setSaving(true); setError("");
    try { await saveService(id, values); setDirty(false); toast.success(m.saved); allowSavedNavigation(); navigate(localizedPath(locale, "dashboard/services")); }
    catch (e) { const result = getApiError(e); setErrors(Object.fromEntries(Object.entries(result.errors).map(([key, messages]) => [key, key.startsWith("translations.") ? lengthMessages.invalid : messages[0]]))); setError(result.message || m.saveFailed); }
    finally { setSaving(false); }
  }
  if (loading) return <ServiceEditorSkeleton m={m} dir={dir} isNew={!id} />;
  if (error && id && !dirty) return <EditorPage title={m.edit} description={m.editorDescription}><div role="alert" className="rounded-lg border border-border bg-white p-8 text-center"><p>{error}</p><Button type="button" className="mt-4" onClick={() => setAttempt((value) => value + 1)}>{m.retry}</Button></div></EditorPage>;
  return <EditorPage title={id ? m.edit : m.create} description={m.editorDescription}>
    <form className="space-y-5" onSubmit={submit} noValidate>
      {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <LocalizedEditorFields dir={dir} locales={editorLocales.map((item, index) => ({ ...item, label: m.languages[index] }))} tabLabel={m.translations} description={m.translationHelp} errorLocales={["en", "fa", "ps"].filter((lang) => Object.keys(errors).some((key) => key.startsWith(`translations.${lang}.`)))} errorLabel={m.languageErrors}>
        {({ locale: lang, direction }) => <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-6"><Field label={m.titleField} required={lang === "en"} helpTextSize="counter" helpText={`${contentLength(values.translations[lang].title)} / ${limits.title} ${lengthMessages.count}`} error={errors[`translations.${lang}.title`]}><Input dir={direction} value={values.translations[lang].title} onChange={(event) => updateTranslation(lang, "title", event.target.value)} /></Field></div>
          <div className="sm:col-span-6"><Field label={m.icon} error={errors.icon}><IconPicker value={values.icon} onChange={(value) => update("icon", value)} icons={serviceIcons} labels={serviceIconLabels} names={Object.fromEntries(Object.entries(serviceIconNames).map(([key, translations]) => [key, translations[locale] ?? translations.en]))} searchLabel={m.iconSearch} emptyLabel={m.iconEmpty} label={m.icon} dir={dir} /></Field></div>
          {[["description", m.descriptionField], ["focus", m.focus]].map(([key, label]) => <div key={key} className="sm:col-span-12"><Field label={label} required={lang === "en"} helpTextSize="counter" helpText={`${contentLength(values.translations[lang][key])} / ${limits[key]} ${lengthMessages.count}`} error={errors[`translations.${lang}.${key}`]}><Textarea dir={direction} rows={4} value={values.translations[lang][key]} onChange={(event) => updateTranslation(lang, key, event.target.value)} /></Field></div>)}
        </div>}
      </LocalizedEditorFields>
      <EditorActions onCancel={() => navigate(localizedPath(locale, "dashboard/services"))} cancelLabel={m.cancel} isSaving={saving} saveLabel={m.save} savingLabel={m.saving} />
    </form>
  </EditorPage>;
}
