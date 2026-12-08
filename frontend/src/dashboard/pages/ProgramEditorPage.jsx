import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getApiError } from "../../api/httpClient";
import {
  deleteProgramCategory,
  getProgram,
  listProgramCategories,
  saveProgram,
  saveProgramCategory,
} from "../../content/programApi";
import Button from "../../components/ui/Button";
import ConfirmationDialog from "../../components/ui/ConfirmationDialog";
import DatePicker from "../../components/ui/DatePicker";
import DropdownSelect from "../../components/ui/DropdownSelect";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Skeleton from "../../components/ui/Skeleton";
import { localizedPath } from "../../lib/localizedPath";
import { brandingMessages } from "../branding/brandingMessages";
import { blogEditorToolbar } from "../blog/blogMessages";
import EditorActions from "../components/editor/EditorActions";
import EditorPage from "../components/editor/EditorPage";
import EditorSection from "../components/editor/EditorSection";
import FileField from "../components/editor/FileField";
import LocalizedEditorFields from "../components/editor/LocalizedEditorFields";
import { editorLocales } from "../components/editor/editorLocales";
import RichTextField from "../components/editor/RichTextField";
import { emptyRichTextDocument } from "../components/editor/richTextValue";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";
import MediaPickerDialog from "../media/MediaPickerDialog";
import { programCategoryMessages } from "../programs/programCategoryMessages";
import { programMessages } from "../programs/programMessages";

const languages = ["en", "fa", "ps"];
const emptyTranslation = () => ({
  title: "",
  description: structuredClone(emptyRichTextDocument),
  location: "",
});
const localDate = () => new Date().toLocaleDateString("en-CA");
const blank = () => ({
  published_at: localDate(),
  program_category_id: "",
  featured_media_id: "",
  translations: Object.fromEntries(languages.map((language) => [language, emptyTranslation()])),
});
const blankCategory = () => ({ names: { en: "", fa: "", ps: "" } });

export function ProgramEditorSkeleton({ m, dir, isNew = false }) {
  const field = (key) => (
    <div className="space-y-2" key={key}>
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-10 w-full" />
    </div>
  );

  return (
    <EditorPage description={m.translationNote} title={isNew ? m.create : m.edit}>
      <div aria-busy="true" className="space-y-5" role="status">
        <span className="sr-only">{m.loading}</span>
        <div className="grid items-stretch gap-4 lg:grid-cols-12">
          <EditorSection className="lg:col-span-8 xl:col-span-9" title={m.programDetails}>
            <div className="grid gap-4 sm:grid-cols-2">{["date", "category"].map(field)}</div>
          </EditorSection>
          <EditorSection className="lg:col-span-4 xl:col-span-3 lg:self-start">
            <Skeleton className="h-44 w-full" />
          </EditorSection>
        </div>
        <section className="w-full min-w-0 max-w-full rounded-lg border border-border bg-white p-4 shadow-card sm:p-6" dir={dir}>
          <div className="border-b border-border pb-4">
            <div className="space-y-1"><Skeleton className="h-6 w-32" /><Skeleton className="h-5 w-72 max-w-full" /></div>
            <div className="mt-4 grid grid-cols-3 rounded-md border border-border bg-surface-muted p-1">
              {[1, 2, 3].map((item) => <div className="grid min-h-10 place-items-center px-2" key={item}><Skeleton className="h-4 w-16" /></div>)}
            </div>
          </div>
          <div className="space-y-4 pt-5">
            <div className="grid gap-4 sm:grid-cols-2">{[1, 2].map(field)}</div>
            <Skeleton className="h-32 w-full" />
          </div>
        </section>
        <div className="flex justify-end gap-2"><Skeleton className="h-10 w-20" /><Skeleton className="h-10 w-24" /></div>
      </div>
    </EditorPage>
  );
}

export default function ProgramEditorPage({ locale, id }) {
  const m = programMessages[locale] ?? programMessages.en;
  const cm = programCategoryMessages[locale] ?? programCategoryMessages.en;
  const dir = locale === "en" ? "ltr" : "rtl";
  const navigate = useNavigate();
  const [values, setValues] = useState(blank);
  const [status, setStatus] = useState("draft");
  const [media, setMedia] = useState(null);
  const [categories, setCategories] = useState([]);
  const [picker, setPicker] = useState(false);
  const [loading, setLoading] = useState(!!id);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [dirty, setDirty] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [categoryForm, setCategoryForm] = useState(blankCategory);
  const [categoryError, setCategoryError] = useState("");
  const [categoryBusy, setCategoryBusy] = useState(false);
  const [confirmCategoryDelete, setConfirmCategoryDelete] = useState(false);
  const categoryBusyRef = useRef(false);
  const allowSavedNavigation = useUnsavedChangesWarning({ isDirty: dirty, message: m.discard });

  useEffect(() => {
    let active = true;
    listProgramCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch(() => {
        if (active) toast.error(m.failed);
      });

    if (id) {
      getProgram(id)
        .then((program) => {
          if (!active) return;
          setValues({
            published_at: program.published_at || "",
            program_category_id: String(program.program_category_id || ""),
            featured_media_id: program.featured_media_id || "",
            translations: Object.fromEntries(languages.map((language) => [
              language,
              {
                ...emptyTranslation(),
                ...Object.fromEntries(Object.entries(program.translations?.[language] || {})
                  .filter(([field, value]) => value != null && (field !== "description" || typeof value === "object"))),
              },
            ])),
          });
          setMedia(program.featured_media);
          setStatus(program.status);
        })
        .catch((error) => {
          if (active) setLoadError(getApiError(error).message || m.failed);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [id, m.failed]);

  const updateDetails = (field, value) => {
    setDirty(true);
    setValues((current) => ({ ...current, [field]: value }));
  };
  const updateTranslation = (language, field, value) => {
    setDirty(true);
    setValues((current) => ({
      ...current,
      translations: {
        ...current.translations,
        [language]: { ...current.translations[language], [field]: value },
      },
    }));
  };
  const fieldError = (key) => errors[key] ? (key === "translations.en.title" ? m.titleRequired : m.invalid) : undefined;

  async function submit(nextStatus) {
    if (!values.translations.en.title.trim()) {
      setErrors({ "translations.en.title": [m.titleRequired] });
      toast.error(m.titleRequired);
      return;
    }
    setSaving(true);
    setErrors({});
    try {
      const program = await saveProgram(id, {
        ...values,
        status: nextStatus,
        program_category_id: values.program_category_id || null,
        published_at: values.published_at || null,
        featured_media_id: values.featured_media_id || null,
      });
      setStatus(program.status);
      setDirty(false);
      toast.success(m.saved);
      if (!id) {
        allowSavedNavigation();
        navigate(localizedPath(locale, `dashboard/activities/${program.id}/edit`), { replace: true });
      }
    } catch (saveError) {
      const api = getApiError(saveError);
      setErrors(api.errors || {});
      toast.error(api.status === 422 ? m.invalid : api.message || m.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  async function saveCategoryForm() {
    if (categoryBusyRef.current) return;
    categoryBusyRef.current = true;
    setCategoryBusy(true);
    setCategoryError("");
    try {
      const item = await saveProgramCategory(categoryId || null, categoryForm);
      setCategories((current) => [...current.filter((category) => category.id !== item.id), item]
        .sort((a, b) => a.slug.localeCompare(b.slug)));
      updateDetails("program_category_id", String(item.id));
      setCategoryOpen(false);
      toast.success(cm.saved);
    } catch (error) {
      setCategoryError(getApiError(error).message || m.saveFailed);
    } finally {
      categoryBusyRef.current = false;
      setCategoryBusy(false);
    }
  }

  async function removeCategory() {
    if (categoryBusyRef.current || !categoryId) return;
    categoryBusyRef.current = true;
    setCategoryBusy(true);
    setCategoryError("");
    try {
      await deleteProgramCategory(categoryId);
      setCategories((current) => current.filter((item) => String(item.id) !== categoryId));
      if (String(values.program_category_id) === categoryId) updateDetails("program_category_id", "");
      setCategoryId("");
      setCategoryForm(blankCategory());
      setConfirmCategoryDelete(false);
      toast.success(cm.remove);
    } catch (error) {
      setCategoryError(getApiError(error).message || m.saveFailed);
      setConfirmCategoryDelete(false);
    } finally {
      categoryBusyRef.current = false;
      setCategoryBusy(false);
    }
  }

  if (loading) return <ProgramEditorSkeleton dir={dir} m={m} />;
  if (loadError) {
    return <EditorPage title={m.edit}><p role="alert">{loadError}</p><Button onClick={() => navigate(localizedPath(locale, "dashboard/activities"))}>{m.back}</Button></EditorPage>;
  }

  return (
    <EditorPage description={m.translationNote} title={id ? m.edit : m.create}>
      <form className="space-y-5" noValidate onSubmit={(event) => { event.preventDefault(); void submit(status); }}>
        <div className="grid items-stretch gap-4 lg:grid-cols-12">
          <EditorSection className="lg:col-span-8 xl:col-span-9" title={m.programDetails}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field error={fieldError("published_at")} label={m.date} required>
                <DatePicker dir={dir} locale={locale} onChange={(value) => updateDetails("published_at", value)} value={values.published_at} />
              </Field>
              <Field error={fieldError("program_category_id")} label={m.category} required>
                <DropdownSelect
                  dir={dir}
                  onValueChange={(value) => updateDetails("program_category_id", value === "none" ? "" : value)}
                  options={[{ value: "none", label: cm.unavailable }, ...categories.map((item) => ({ value: String(item.id), label: item.names?.[locale] || item.names?.en }))]}
                  value={values.program_category_id || "none"}
                />
              </Field>
            </div>
            <div className="mt-4">
              <Button disabled={categoryBusy} onClick={() => setCategoryOpen((open) => !open)} type="button" variant="outline">
                {cm.manage}
              </Button>
            </div>
            {categoryOpen && (
              <div className="mt-5 space-y-3 rounded-lg border border-border bg-surface-muted p-4">
                <DropdownSelect
                  aria-label={cm.manage}
                  dir={dir}
                  disabled={categoryBusy}
                  onValueChange={(value) => {
                    const item = categories.find((category) => String(category.id) === value);
                    setCategoryId(value === "new" ? "" : value);
                    setCategoryForm({ names: { en: item?.names?.en || "", fa: item?.names?.fa || "", ps: item?.names?.ps || "" } });
                  }}
                  options={[{ value: "new", label: cm.create }, ...categories.map((item) => ({ value: String(item.id), label: item.names?.[locale] || item.names?.en }))]}
                  value={categoryId || "new"}
                />
                <div className="grid gap-3 sm:grid-cols-3">
                  {languages.map((language) => (
                    <Field key={language} label={`${cm.names} · ${language.toUpperCase()}`} required={language === "en"}>
                      <Input
                        dir={language === "en" ? "ltr" : "rtl"}
                        disabled={categoryBusy}
                        onChange={(event) => setCategoryForm((current) => ({
                          names: { ...current.names, [language]: event.target.value },
                        }))}
                        value={categoryForm.names[language]}
                      />
                    </Field>
                  ))}
                </div>
                {categoryError && <p className="text-red-700" role="alert">{categoryError}</p>}
                <Button disabled={categoryBusy} isLoading={categoryBusy} loadingLabel={m.saving} onClick={() => void saveCategoryForm()} type="button">
                  {cm.save}
                </Button>
                {categoryId && (
                  <Button className="ms-2" disabled={categoryBusy} onClick={() => setConfirmCategoryDelete(true)} type="button" variant="outline">
                    {cm.remove}
                  </Button>
                )}
              </div>
            )}
          </EditorSection>
          <EditorSection className="lg:col-span-4 xl:col-span-3 lg:self-start">
            <FileField
              chooseMediaLabel={m.chooseImage}
              dir={dir}
              error={fieldError("featured_media_id")}
              helpText={m.imageHelp}
              label={m.image}
              messages={brandingMessages[locale]?.fileField}
              onChange={() => {
                setMedia(null);
                updateDetails("featured_media_id", "");
              }}
              onChooseMedia={() => setPicker(true)}
              previewAreaClassName="h-44"
              required
              value={{ file: null, media, removeExisting: false }}
            />
          </EditorSection>
        </div>
        <LocalizedEditorFields
          description={m.translationNote}
          dir={dir}
          errorLabel={m.invalid}
          errorLocales={languages.filter((language) => Object.keys(errors).some((key) => key.startsWith(`translations.${language}.`)))}
          locales={editorLocales.map((item, index) => ({ ...item, label: m.languages[index] }))}
          tabLabel={m.translations}
        >
          {({ locale: language, direction }) => (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {[["title", m.titleField], ["location", m.location]].map(([field, label]) => (
                  <Field error={fieldError(`translations.${language}.${field}`)} key={field} label={label} required>
                    <Input dir={direction} onChange={(event) => updateTranslation(language, field, event.target.value)} value={values.translations[language][field]} />
                  </Field>
                ))}
              </div>
              <RichTextField
                ariaLabel={m.descriptionField}
                dir={direction}
                error={fieldError(`translations.${language}.description`)}
                id={`program-description-${language}`}
                label={m.descriptionField}
                labels={blogEditorToolbar[locale]}
                onChange={(value) => updateTranslation(language, "description", value)}
                required
                value={values.translations[language].description}
              />
            </div>
          )}
        </LocalizedEditorFields>
        <EditorActions
          cancelLabel={m.cancel}
          draftAction={status === "published" ? { label: m.saveDraft, onClick: () => void submit("draft") } : null}
          isSaving={saving}
          onCancel={() => navigate(localizedPath(locale, "dashboard/activities"))}
          publishAction={{ label: m.publish, onClick: () => void submit("published") }}
          saveLabel={status === "published" ? m.saveChanges : m.saveDraft}
          savingLabel={m.saving}
        />
      </form>
      <ConfirmationDialog
        cancelLabel={m.cancel}
        confirmLabel={cm.remove}
        confirmVariant="destructive"
        description={cm.description}
        dir={dir}
        isPending={categoryBusy}
        onConfirm={() => void removeCategory()}
        onOpenChange={setConfirmCategoryDelete}
        open={confirmCategoryDelete}
        pendingLabel={cm.deleting}
        title={cm.confirm}
      />
      <MediaPickerDialog
        accept=".jpg,.jpeg,.png,.webp"
        dir={dir}
        locale={locale}
        onOpenChange={setPicker}
        onSelect={(item) => {
          setMedia(item);
          updateDetails("featured_media_id", item.id);
        }}
        open={picker}
        usable={(item) => ["image/jpeg", "image/png", "image/webp"].includes(item.mime_type)}
      />
    </EditorPage>
  );
}
