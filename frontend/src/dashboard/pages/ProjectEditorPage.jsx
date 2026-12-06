import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { getApiError } from '../../api/httpClient';
import Button from '../../components/ui/Button';
import Field from '../../components/ui/Field';
import Input from '../../components/ui/Input';
import DatePicker from '../../components/ui/DatePicker';
import DropdownSelect from '../../components/ui/DropdownSelect';
import Skeleton from '../../components/ui/Skeleton';
import { getProject, saveProject } from '../../content/projectsApi';
import { localizedPath } from '../../lib/localizedPath';
import EditorPage from '../components/editor/EditorPage';
import EditorSection from '../components/editor/EditorSection';
import EditorActions from '../components/editor/EditorActions';
import LocalizedEditorFields from '../components/editor/LocalizedEditorFields';
import { editorLocales } from '../components/editor/editorLocales';
import useUnsavedChangesWarning from '../components/editor/useUnsavedChangesWarning';
import { projectMessages } from './projectMessages';

const languages = ['en', 'fa', 'ps'];
const blankTranslation = () => ({ title: '', donor: '' });
const blank = () => ({ reference: '', start_date: '', end_date: '', project_status: 'ongoing', publication_status: 'draft', translations: Object.fromEntries(languages.map(lang => [lang, blankTranslation()])) });

export default function ProjectEditorPage({ locale, id, isSkeleton = false }) {
 const m = projectMessages[locale] || projectMessages.en, dir = locale === 'en' ? 'ltr' : 'rtl';
 const navigate = useNavigate();
 const [values, setValues] = useState(blank), [errors, setErrors] = useState({}), [error, setError] = useState(''), [loading, setLoading] = useState(Boolean(id) || isSkeleton), [saving, setSaving] = useState(false), [dirty, setDirty] = useState(false), [attempt, setAttempt] = useState(0);
 const allowSavedNavigation = useUnsavedChangesWarning({ isDirty: dirty });
 useEffect(() => {
  if (!id || isSkeleton) return undefined;
  const controller = new AbortController();
  queueMicrotask(() => { if (!controller.signal.aborted) { setLoading(true); setError(''); } });
  getProject(id, controller.signal).then(item => { if (!controller.signal.aborted) setValues({ ...item, translations: Object.fromEntries(languages.map(lang => [lang, { ...blankTranslation(), ...item.translations?.[lang] }])) }); }).catch(() => { if (!controller.signal.aborted) setError('load'); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
  return () => controller.abort();
 }, [id, attempt, isSkeleton]);
 const update = (key, value) => { setValues(v => ({ ...v, [key]: value })); setDirty(true); };
 const updateTranslation = (lang, key, value) => { setValues(v => ({ ...v, translations: { ...v.translations, [lang]: { ...v.translations[lang], [key]: value } } })); setDirty(true); };
 async function submit(event) {
  event.preventDefault(); const next = {};
  if (!/^[\p{L}\p{N}/-]{1,50}$/u.test(values.reference)) next.reference = m.invalidReference;
  if (!values.start_date) next.start_date = m.required;
  if (!values.end_date || (values.start_date && values.end_date < values.start_date)) next.end_date = m.invalidDate;
  for (const lang of languages) { const entry = values.translations[lang]; if (lang === 'en' || Object.values(entry).some(v => v.trim())) for (const key of ['title','donor']) { if (!entry[key].trim()) next[`translations.${lang}.${key}`] = m.required; else if ([...entry[key]].length > 255) next[`translations.${lang}.${key}`] = m.tooLong; } }
  setErrors(next); if (Object.keys(next).length) { toast.error(m.validation); return; }
  setSaving(true); setError('');
  try { await saveProject(id, values); setDirty(false); toast.success(m.saved); allowSavedNavigation(); navigate(localizedPath(locale, 'dashboard/projects')); }
  catch (e) { const result = getApiError(e); setErrors(Object.fromEntries(Object.entries(result.errors).map(([key]) => [key, m.validation]))); setError('save'); }
  finally { setSaving(false); }
 }
 if (error === 'load') return <EditorPage title={m.edit}><div role="alert" className="rounded-lg border border-border bg-white p-8 text-center"><p>{m.failed}</p><Button className="mt-4" onClick={() => setAttempt(v => v + 1)}>{m.retry}</Button></div></EditorPage>;
 const formField = (key, label, control, helpText) => <Field label={label} required error={errors[key]} helpTextSize={key === 'reference' ? 'counter' : undefined} helpText={helpText}>{control}</Field>;
 const skeletonField = (help = false) => <div className="space-y-2"><Skeleton className="h-4 w-28"/><Skeleton className="h-10 w-full"/>{help && <Skeleton className="h-5 w-64 max-w-full"/>}</div>;
 return <EditorPage title={id ? m.edit : m.create} description={m.description}>
  <form className="space-y-5" onSubmit={submit} noValidate aria-busy={loading || saving}>
   {loading && <span role="status" className="sr-only">{m.loading}</span>}
   {error === 'save' && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{m.saveFailed}</p>}
   <EditorSection title={m.details}><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
    <div className="lg:col-span-4">{loading ? skeletonField(true) : formField('reference', m.reference, <Input dir="auto" value={values.reference} maxLength={50} onChange={e => update('reference', e.target.value)} />, m.referenceHelp)}</div>
    <div className="lg:col-span-4">{loading ? skeletonField() : formField('start_date', m.start, <DatePicker locale={locale} dir={dir} value={values.start_date} onChange={value => update('start_date', value)} />)}</div>
    <div className="lg:col-span-4">{loading ? skeletonField() : formField('end_date', m.end, <DatePicker locale={locale} dir={dir} value={values.end_date} onChange={value => update('end_date', value)} />)}</div>
    <div className="lg:col-span-6">{loading ? skeletonField() : formField('project_status', m.projectStatus, <DropdownSelect dir={dir} value={values.project_status} onValueChange={value => update('project_status', value)} options={['ongoing','completed'].map(value => ({ value, label: m[value] }))} />)}</div>
    <div className="lg:col-span-6">{loading ? skeletonField() : formField('publication_status', m.publication, <DropdownSelect dir={dir} value={values.publication_status} onValueChange={value => update('publication_status', value)} options={['draft','published'].map(value => ({ value, label: m[value] }))} />)}</div>
   </div></EditorSection>
   <LocalizedEditorFields dir={dir} locales={editorLocales.map((item, index) => ({ ...item, label: m.languages[index] }))} tabLabel={m.translations} description={m.translationHelp} errorLocales={languages.filter(lang => Object.keys(errors).some(key => key.startsWith(`translations.${lang}.`)))} errorLabel={m.languageErrors}>
    {({ locale: lang, direction }) => <div className="grid gap-4 sm:grid-cols-2">{['title','donor'].map(key => <div key={key}>{loading ? skeletonField() : <Field label={key === 'title' ? m.titleField : m.donor} required={lang === 'en'} error={errors[`translations.${lang}.${key}`]}><Input dir={direction} value={values.translations[lang][key]} maxLength={255} onChange={e => updateTranslation(lang, key, e.target.value)} /></Field>}</div>)}</div>}
   </LocalizedEditorFields>
   {loading ? <div className="flex justify-end gap-2"><Skeleton className="h-10 w-20"/><Skeleton className="h-10 w-28"/></div> : <EditorActions onCancel={() => navigate(localizedPath(locale, 'dashboard/projects'))} cancelLabel={m.cancel} isSaving={saving} saveLabel={m.save} savingLabel={m.saving} />}
  </form>
 </EditorPage>;
}
