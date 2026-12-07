import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getApiError } from "../../api/httpClient";
import Button from "../../components/ui/Button";
import ConfirmationDialog from "../../components/ui/ConfirmationDialog";
import { categoryMessages } from "../components/categoryMessages";
import DatePicker from "../../components/ui/DatePicker";
import DropdownSelect from "../../components/ui/DropdownSelect";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Skeleton from "../../components/ui/Skeleton";
import { localizedPath } from "../../lib/localizedPath";
import EditorActions from "../components/editor/EditorActions";
import EditorPage from "../components/editor/EditorPage";
import EditorSection from "../components/editor/EditorSection";
import FileField from "../components/editor/FileField";
import LocalizedEditorFields from "../components/editor/LocalizedEditorFields";
import { editorLocales } from "../components/editor/editorLocales";
import RichTextController from "../components/editor/RichTextController";
import { emptyRichTextDocument } from "../components/editor/richTextValue";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";
import MediaPickerDialog from "../media/MediaPickerDialog";
import {
  deleteCategory,
  getPost,
  listCategories,
  saveCategory,
  savePost,
} from "../blog/blogApi";
import { blogEditorToolbar, blogMessages } from "../blog/blogMessages";
import { localBlogDate } from "../blog/blogDate";
import { brandingMessages } from "../branding/brandingMessages";

const translation = z.object({
  title: z.string(),
  body: z.any(),
  reading_minutes: z.union([z.string(), z.number()]),
});
const schema = z.object({
  published_at: z.string(),
  blog_category_id: z.string(),
  featured_media_id: z.union([z.string(), z.number()]),
  translations: z.object({ en: translation, fa: translation, ps: translation }),
});
const blankTranslation = () => ({
  title: "",
  body: structuredClone(emptyRichTextDocument),
  reading_minutes: "",
});
const blank = () => ({
  published_at: localBlogDate(),
  blog_category_id: "",
  featured_media_id: "",
  translations: {
    en: blankTranslation(),
    fa: blankTranslation(),
    ps: blankTranslation(),
  },
});

export function BlogEditorSkeleton({ m, dir, isNew = false }) {
  const skeletonField = () => (
    <div className="space-y-2">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-10 w-full" />
    </div>
  );
  const toolbarItems = [
    "button",
    "button",
    "button",
    "separator",
    "button",
    "button",
    "button",
    "button",
    "button",
    "button",
    "separator",
    "button",
    "button",
    "button",
    "separator",
    "button",
    "button",
  ];
  return (
    <EditorPage
      title={isNew ? m.create : m.edit}
      description={m.requiredPublish}
    >
      <div aria-busy="true" className="space-y-5" role="status">
        <span className="sr-only">{m.loadingPosts}</span>
        <div className="grid items-stretch gap-4 lg:grid-cols-12">
          <EditorSection title={m.title} className="lg:col-span-8 xl:col-span-9">
            <div className="grid gap-4 sm:grid-cols-2">
              {skeletonField()}
              {skeletonField()}
              <Skeleton className="h-10 w-44" />
            </div>
          </EditorSection>
          <EditorSection className="lg:col-span-4 xl:col-span-3 lg:self-start">
            <div className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-44 w-full" />
            </div>
          </EditorSection>
        </div>
        <section
          className="w-full min-w-0 max-w-full rounded-lg border border-border bg-white p-4 shadow-card sm:p-6"
          dir={dir}
        >
          <div className="border-b border-border pb-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <Skeleton className="h-6 w-28" />
                <Skeleton className="h-5 w-64 max-w-full" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>
            <div className="mt-4 grid grid-cols-3 rounded-md border border-border bg-surface-muted p-1">
              {[0, 1, 2].map((index) => (
                <div
                  className="grid min-h-10 place-items-center px-2"
                  key={index}
                >
                  <Skeleton className="h-4 w-16 max-w-full" />
                </div>
              ))}
            </div>
          </div>
          <div className="w-full min-w-0 max-w-full space-y-4 pt-5">
            <div className="grid gap-4 sm:grid-cols-2">
              {skeletonField()}
              {skeletonField()}
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <div className="overflow-hidden rounded-md border border-border">
                <div className="flex flex-wrap items-center gap-0.5 border-b border-border bg-surface-muted px-2 py-1.5">
                  {toolbarItems.map((item, index) =>
                    item === "separator" ? (
                      <span
                        aria-hidden="true"
                        className="mx-1 h-5 w-px bg-border"
                        key={index}
                      />
                    ) : (
                      <span
                        className="grid size-8 place-items-center"
                        key={index}
                      >
                        <Skeleton className="size-4" />
                      </span>
                    ),
                  )}
                </div>
                <div className="h-[200px] bg-white p-3 lg:h-[260px]">
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>
            </div>
          </div>
        </section>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Skeleton className="h-5 w-32" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-10 w-20" />
            <Skeleton className="h-10 w-20" />
            <Skeleton className="h-10 w-28" />
          </div>
        </div>
      </div>
    </EditorPage>
  );
}

export default function BlogEditorPage({ locale, id }) {
  const m = blogMessages[locale] ?? blogMessages.en;
  const dir = locale === "en" ? "ltr" : "rtl";
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [media, setMedia] = useState(null);
  const [picker, setPicker] = useState(false);
  const [loading, setLoading] = useState(!!id);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedStatus, setSavedStatus] = useState("draft");
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [categoryForm, setCategoryForm] = useState({
    names: { en: "", fa: "", ps: "" },
  });
  const [categoryError, setCategoryError] = useState("");
  const [categoryBusy, setCategoryBusy] = useState(false);
  const [confirmCategoryDelete, setConfirmCategoryDelete] = useState(false);
  const categoryBusyRef = useRef(false);
  const cm = categoryMessages[locale] ?? categoryMessages.en;
  const failedMessage = useRef(m.failed);
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: blank(),
  });
  const {
    register,
    control,
    reset,
    setValue,
    getValues,
    setError,
    formState: { errors, isDirty },
  } = form;
  const allowSavedNavigation = useUnsavedChangesWarning({
    isDirty,
    message: m.discard,
  });
  useEffect(() => {
    failedMessage.current = m.failed;
  }, [m.failed]);
  useEffect(() => {
    let active = true;
    listCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch(() => {
        if (active) toast.error(failedMessage.current);
      });
    if (id)
      getPost(id)
        .then((post) => {
          if (!active) return;
          const readingMinutes = ["en", "fa", "ps"]
            .map((lang) => post.translations?.[lang]?.reading_minutes)
            .find((value) => value != null && value !== "");
          reset({
            published_at: post.published_at || "",
            blog_category_id: String(post.blog_category_id || ""),
            featured_media_id: post.featured_media_id || "",
            translations: Object.fromEntries(
              ["en", "fa", "ps"].map((lang) => {
                const entry = post.translations?.[lang] || {};
                return [
                  lang,
                  {
                    title: entry.title || "",
                    body: entry.body || structuredClone(emptyRichTextDocument),
                    reading_minutes: String(readingMinutes ?? ""),
                  },
                ];
              }),
            ),
          });
          setMedia(post.featured_media);
          setSavedStatus(post.status);
        })
        .catch((e) => {
          if (active)
            setLoadError(getApiError(e).message || failedMessage.current);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    return () => {
      active = false;
    };
  }, [id, reset]);
  function checkPublish(values) {
    let first = "";
    for (const name of [
      "published_at",
      "blog_category_id",
      "featured_media_id",
    ])
      if (!values[name]) {
        setError(name, { message: m.publishError });
        first ||= name;
      }
    for (const name of ["title", "body", "reading_minutes"]) {
      const value = values.translations.en[name];
      if (
        !value ||
        (name === "body" && !JSON.stringify(value).includes('"text"'))
      ) {
        setError(`translations.en.${name}`, { message: m.publishError });
        first ||= name;
      }
    }
    if (first) {
      toast.error(m.publishError);
      return false;
    }
    return true;
  }
  async function submit(status) {
    const valid = await form.trigger();
    if (!valid) {
      toast.error(m.invalid);
      return;
    }
    const values = getValues();
    if (!values.translations.en.title.trim()) {
      const message = { en: "Enter an English title to save.", fa: "برای ذخیره، عنوان انگلیسی را وارد کنید.", ps: "د خوندي کولو لپاره انګلیسي سرلیک ولیکئ." }[locale] ?? "Enter an English title to save.";
      setError("translations.en.title", { message });
      toast.error(message);
      return;
    }
    if (status === "published" && !checkPublish(values)) return;
    setSaving(true);
    try {
      const payload = {
        ...values,
        status,
        blog_category_id: values.blog_category_id || null,
        featured_media_id: values.featured_media_id || null,
        published_at: values.published_at || null,
        translations: Object.fromEntries(
          ["en", "fa", "ps"].map((lang) => {
            const entry = values.translations[lang];
            const hasText =
              entry.title || JSON.stringify(entry.body).includes('"text"') ||
              (lang === "en" && entry.reading_minutes);
            return [
              lang,
              hasText
                ? { ...entry, reading_minutes: values.translations.en.reading_minutes || null }
                : {},
            ];
          }),
        ),
      };
      const saved = await savePost(id, payload);
      reset({ ...values, published_at: saved.published_at || "" });
      setSavedStatus(saved.status);
      toast.success(m.saved);
      if (!id) {
        allowSavedNavigation();
        navigate(localizedPath(locale, `dashboard/blog/${saved.id}/edit`), {
          replace: true,
        });
      }
    } catch (e) {
      const api = getApiError(e);
      Object.entries(api.errors || {}).forEach(([key, messages]) =>
        setError(key, { message: locale === "en" ? messages[0] : m.invalid }),
      );
      toast.error(
        api.status === 422 ? m.publishError : api.message || m.saveFailed,
      );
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
      const item = await saveCategory(categoryId || null, categoryForm);
      setCategories((current) => [...current.filter((category) => category.id !== item.id), item].sort((a, b) => a.slug.localeCompare(b.slug)));
      setValue("blog_category_id", String(item.id), { shouldDirty: true });
      setCategoryOpen(false);
      toast.success(m.categorySaved);
    } catch (e) {
      setCategoryError(getApiError(e).message || m.saveFailed);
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
      await deleteCategory(categoryId);
      setCategories((current) => current.filter((item) => String(item.id) !== categoryId));
      if (String(getValues("blog_category_id")) === categoryId) setValue("blog_category_id", "", { shouldDirty: true });
      setCategoryId("");
      setCategoryForm({ names: { en: "", fa: "", ps: "" } });
      setConfirmCategoryDelete(false);
      toast.success(cm.remove);
    } catch (e) {
      setCategoryError(getApiError(e).message || m.saveFailed);
      setConfirmCategoryDelete(false);
    } finally {
      categoryBusyRef.current = false;
      setCategoryBusy(false);
    }
  }
  const field = (lang, name, label, Component = Input, props = {}) => (
    <Field
      key={name}
      label={label}
      required
      error={errors.translations?.[lang]?.[name]?.message}
    >
      <Component {...register(`translations.${lang}.${name}`)} {...props} />
    </Field>
  );
  if (loading) return <BlogEditorSkeleton m={m} dir={dir} />;
  if (loadError)
    return (
      <EditorPage title={m.title}>
        <p role="alert">{loadError}</p>
        <Button
          onClick={() => navigate(localizedPath(locale, "dashboard/blog"))}
        >
          {m.back}
        </Button>
      </EditorPage>
    );
  return (
    <EditorPage title={id ? m.edit : m.create} description={m.requiredPublish}>
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          void submit(savedStatus);
        }}
        noValidate
      >
        <div className="grid items-stretch gap-4 lg:grid-cols-12">
          <EditorSection title={m.title} className="lg:col-span-8 xl:col-span-9">
            <div className="grid gap-4 sm:grid-cols-2">
              <Controller
                control={control}
                name="published_at"
                render={({ field }) => (
                  <Field
                    label={m.date}
                    required
                    error={errors.published_at?.message}
                  >
                    <DatePicker
                      locale={locale}
                      dir={dir}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  </Field>
                )}
              />
              <Controller
                control={control}
                name="blog_category_id"
                render={({ field }) => (
                  <Field
                    label={m.category}
                    required
                    error={errors.blog_category_id?.message}
                  >
                    <DropdownSelect
                      dir={dir}
                      value={field.value || "none"}
                      onValueChange={(value) =>
                        field.onChange(value === "none" ? "" : value)
                      }
                      onBlur={field.onBlur}
                      options={[
                        { value: "none", label: cm.unavailable },
                        ...categories.map((item) => ({
                          value: String(item.id),
                          label: item.names?.[locale] || item.names?.en,
                        })),
                      ]}
                    />
                  </Field>
                )}
              />
              <div className="self-end">
                <Button
                  variant="outline"
                  type="button"
                  disabled={categoryBusy}
                  onClick={() => setCategoryOpen(!categoryOpen)}
                >
                  {m.categoryManage}
                </Button>
              </div>
            </div>
            {categoryOpen && (
              <div className="mt-5 space-y-3 rounded-lg border border-border bg-surface-muted p-4">
                <DropdownSelect
                  aria-label={m.categoryManage}
                  disabled={categoryBusy}
                  dir={dir}
                  value={categoryId || "new"}
                  onValueChange={(value) => {
                    const item = categories.find((c) => String(c.id) === value);
                    setCategoryId(value === "new" ? "" : value);
                    setCategoryForm({
                      names: {
                        en: item?.names?.en || "",
                        fa: item?.names?.fa || "",
                        ps: item?.names?.ps || "",
                      },
                    });
                  }}
                  options={[
                    { value: "new", label: m.create },
                    ...categories.map((item) => ({
                      value: String(item.id),
                      label: item.names?.[locale] || item.names?.en,
                    })),
                  ]}
                />
                <div className="grid gap-3 sm:grid-cols-3">
                  {["en", "fa", "ps"].map((lang) => (
                    <Field
                      key={lang}
                      label={`${m.names} · ${lang.toUpperCase()}`}
                      required={lang === "en"}
                    >
                      <Input
                        dir={lang === "en" ? "ltr" : "rtl"}
                        disabled={categoryBusy}
                        value={categoryForm.names[lang]}
                        onChange={(e) =>
                          setCategoryForm({
                            ...categoryForm,
                            names: {
                              ...categoryForm.names,
                              [lang]: e.target.value,
                            },
                          })
                        }
                      />
                    </Field>
                  ))}
                </div>
                {categoryError && (
                  <p role="alert" className="text-red-700">
                    {categoryError}
                  </p>
                )}
                <Button type="button" disabled={categoryBusy} isLoading={categoryBusy} loadingLabel={m.saving} onClick={() => void saveCategoryForm()}>
                  {m.categorySave}
                </Button>
                {categoryId && <Button className="ms-2" type="button" variant="outline" disabled={categoryBusy} onClick={() => setConfirmCategoryDelete(true)}>{cm.remove}</Button>}
              </div>
            )}
          </EditorSection>
          <EditorSection className="lg:col-span-4 xl:col-span-3 lg:self-start">
            <FileField
              label={m.featured}
              required
              helpText={m.featuredHelp}
              error={errors.featured_media_id?.message}
              dir={dir}
              messages={brandingMessages[locale]?.fileField}
              chooseMediaLabel={m.chooseImage}
              previewAreaClassName="h-44"
              onChooseMedia={() => setPicker(true)}
              value={{ file: null, media, removeExisting: false }}
              onChange={() => {
                setMedia(null);
                setValue("featured_media_id", "", { shouldDirty: true });
              }}
            />
          </EditorSection>
        </div>
        <LocalizedEditorFields
          dir={dir}
          locales={editorLocales.map((item, index) => ({
            ...item,
            label: m.languageNames[index],
          }))}
          tabLabel={m.translations}
          description={m.translationRequiredNote}
          errorLocales={Object.keys(errors.translations || {})}
          errorLabel={m.languageErrors}
        >
          {({ locale: lang, direction }) => (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {field(lang, "title", m.titleField)}
                {field(lang, "reading_minutes", m.readingMinutes, Input, {
                  type: "number",
                  min: 1,
                  max: 999,
                  onChange: (event) => {
                    for (const language of ["en", "fa", "ps"]) {
                      setValue(`translations.${language}.reading_minutes`, event.target.value, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }
                  },
                })}
              </div>
              <RichTextController
                name={`translations.${lang}.body`}
                control={control}
                label={m.body}
                required
                labels={blogEditorToolbar[locale]}
                placeholder=""
                contentClassName="min-h-[200px] lg:min-h-[260px]"
                dir={direction}
                id={`blog-body-${lang}`}
              />
            </div>
          )}
        </LocalizedEditorFields>
        <EditorActions
          cancelLabel={m.cancel}
          onCancel={() => navigate(localizedPath(locale, "dashboard/blog"))}
          isSaving={saving}
          saveLabel={savedStatus === "published" ? m.saveChanges : m.saveDraft}
          savingLabel={m.saving}
          draftAction={
            savedStatus === "published"
              ? { label: m.saveDraft, onClick: () => void submit("draft") }
              : null
          }
          publishAction={{
            label: m.publish,
            onClick: () => void submit("published"),
          }}
        />
      </form>
      <ConfirmationDialog open={confirmCategoryDelete} onOpenChange={setConfirmCategoryDelete} title={cm.confirm} description={cm.description} cancelLabel={m.cancel} confirmLabel={cm.remove} confirmVariant="destructive" isPending={categoryBusy} pendingLabel={cm.deleting} onConfirm={() => void removeCategory()} dir={dir} />
      <MediaPickerDialog
        open={picker}
        onOpenChange={setPicker}
        locale={locale}
        dir={dir}
        accept=".jpg,.jpeg,.png,.webp"
        usable={(item) =>
          ["image/jpeg", "image/png", "image/webp"].includes(item.mime_type)
        }
        onSelect={(item) => {
          setMedia(item);
          setValue("featured_media_id", item.id, { shouldDirty: true });
        }}
      />
    </EditorPage>
  );
}
