import { contentLength } from "../components/editor/contentLength";
import { heroMessages } from "../../content/homeHeroMessages";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Save } from "lucide-react";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";
import Skeleton from "../../components/ui/Skeleton";
import { assetUrl } from "../../config/site";
import { messages as publicMessages } from "../../i18n/messages";
import { aboutPageContent } from "../../content/aboutPageContent";
import { getAboutSettingsForEdit, saveAboutSettings } from "../../content/aboutApi";
import { getApiError } from "../../api/httpClient";
import EditorPage from "../components/editor/EditorPage";
import EditorSection from "../components/editor/EditorSection";
import FileField from "../components/editor/FileField";
import { brandingMessages } from "../branding/brandingMessages";
import LocalizedEditorFields from "../components/editor/LocalizedEditorFields";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";
import MediaPickerDialog from "../media/MediaPickerDialog";

const copy = {
  en: { title: "About Us", description: "Edit the Home preview and both About page sections.", sections: ["Home Page: About Preview", "About Us: First Section", "About Us: Second Section"], titleField: "Title", descriptionField: "Description", paragraph: "Paragraph", item: "List item", image: "Image", choose: "Choose from Media Library", save: "Save all sections", saving: "Saving", saved: "About content saved", failed: "Could not save About content", loadFailed: "Could not load About content", retry: "Retry", language: "Content language", languageHelp: "Edit each language, then save all sections together.", required: "This field is required", discard: "You have unsaved changes. Leave this page?" },
  fa: { title: "درباره ما", description: "پیش‌نمایش خانه و هر دو بخش صفحه درباره ما را ویرایش کنید.", sections: ["صفحه خانه: پیش‌نمایش درباره ما", "درباره ما: بخش اول", "درباره ما: بخش دوم"], titleField: "عنوان", descriptionField: "توضیحات", paragraph: "پاراگراف", item: "مورد فهرست", image: "تصویر", choose: "انتخاب از کتابخانه رسانه", save: "ذخیره همه بخش‌ها", saving: "در حال ذخیره", saved: "محتوای درباره ما ذخیره شد", failed: "ذخیره محتوا انجام نشد", loadFailed: "بارگذاری محتوا انجام نشد", retry: "تلاش دوباره", language: "زبان محتوا", languageHelp: "هر زبان را ویرایش کنید و سپس همه بخش‌ها را ذخیره کنید.", required: "این قسمت ضروری است", discard: "تغییرات ذخیره نشده دارید. صفحه را ترک می‌کنید؟" },
  ps: { title: "زموږ په اړه", description: "د کور لنډه برخه او د زموږ په اړه پاڼې دواړه برخې سمې کړئ.", sections: ["کور پاڼه: زموږ په اړه لنډه برخه", "زموږ په اړه: لومړۍ برخه", "زموږ په اړه: دویمه برخه"], titleField: "سرلیک", descriptionField: "تشریح", paragraph: "پاراګراف", item: "د لېست توکی", image: "انځور", choose: "له رسنیو کتابتون څخه غوره کړئ", save: "ټولې برخې خوندي کړئ", saving: "خوندي کېږي", saved: "منځپانګه خوندي شوه", failed: "منځپانګه خوندي نه شوه", loadFailed: "منځپانګه پورته نه شوه", retry: "بیا هڅه", language: "د منځپانګې ژبه", languageHelp: "هره ژبه سمه کړئ او بیا ټولې برخې خوندي کړئ.", required: "دا برخه اړینه ده", discard: "ناخوندي بدلونونه لرئ. پاڼه پرېږدئ؟" },
};
const sections = ["home", "overview", "approach"];
const languages = ["en", "fa", "ps"];
const sectionDescriptions = {
  en: ["Edit the introduction and four highlights shown on the Home page.", "Edit the first section shown on the About Us page.", "Edit the second section shown on the About Us page."],
  fa: ["متن معرفی و چهار مورد برجسته صفحه خانه را ویرایش کنید.", "محتوای بخش اول صفحه درباره ما را ویرایش کنید.", "محتوای بخش دوم صفحه درباره ما را ویرایش کنید."],
  ps: ["د کور پاڼې پېژندنه او څلور مهم ټکي سم کړئ.", "زموږ په اړه پاڼې د لومړۍ برخې منځپانګه سمه کړئ.", "زموږ په اړه پاڼې د دویمې برخې منځپانګه سمه کړئ."],
};
const defaultImages = { home: "media/about-section.jpg", overview: "media/about-us-1.jpg", approach: "media/about-us-2.png" };

function defaults() {
  return {
    translations: Object.fromEntries(languages.map((language) => {
      const home = publicMessages[language].aboutSection;
      return [language, { home: { title: home.title, paragraph: home.paragraph, benefits: home.benefits }, overview: { title: aboutPageContent[language].overview.title, paragraph: aboutPageContent[language].overview.paragraph }, approach: { title: aboutPageContent[language].approach.title, paragraph: aboutPageContent[language].approach.paragraph } }];
    })),
    home_media_id: null, overview_media_id: null, approach_media_id: null,
  };
}

function AboutEditorSkeleton({ label }) {
  return <div aria-busy="true" role="status" className="space-y-8">
    <span className="sr-only">{label}</span>
    {sections.map((section) => <div key={section} className="grid items-start gap-4 lg:grid-cols-12">
      <div className="rounded-lg border border-border bg-white p-4 shadow-card sm:p-6 lg:col-span-8 xl:col-span-9">
        <div className="border-b border-border pb-4"><Skeleton className="h-5 w-48" /><Skeleton className="mt-1 h-4 w-full max-w-md" /><div className="mt-4 grid grid-cols-3 gap-2 rounded-md border border-border bg-surface-muted p-1">{languages.map((language) => <Skeleton key={language} className="h-10 w-full" />)}</div></div>
        <div className="space-y-4 pt-5"><div className="space-y-2"><Skeleton className="h-4 w-20" /><Skeleton className="h-10 w-full" /></div><div className="space-y-2"><Skeleton className="h-4 w-24" /><Skeleton className="h-40 w-full" /></div>{section === "home" && <div className="grid gap-4 sm:grid-cols-2">{[0, 1, 2, 3].map((index) => <div key={index} className="space-y-2"><Skeleton className="h-4 w-24" /><Skeleton className="h-10 w-full" /></div>)}</div>}</div>
      </div>
      <EditorSection className="lg:col-span-4 xl:col-span-3"><div className="space-y-2"><Skeleton className="h-4 w-16" /><Skeleton className="h-40 w-full" /></div></EditorSection>
    </div>)}
  </div>;
}

export function AboutSettingsLoading({ locale }) {
  const m = copy[locale] ?? copy.en;
  const label = locale === "fa" ? "در حال بارگذاری" : locale === "ps" ? "پورته کېږي" : "Loading";

  return <EditorPage title={m.title} description={m.description} actions={<Skeleton className="h-10 w-36" />}><AboutEditorSkeleton label={label} /></EditorPage>;
}

export default function AboutSettingsPage({ locale }) {
  const m = copy[locale] ?? copy.en;
  const lengthMessages = heroMessages[locale] ?? heroMessages.en;
  const [status, setStatus] = useState("loading");
  const [images, setImages] = useState({});
  const [removedImages, setRemovedImages] = useState({});
  const [picker, setPicker] = useState(null);
  const [serverErrors, setServerErrors] = useState({});
  const [message, setMessage] = useState("");
  const { register, handleSubmit, reset, setValue, control, formState: { errors, isDirty, isSubmitting } } = useForm({ defaultValues: defaults() });
  const mediaIds = useWatch({ control });
  const lengthRule = (limit) => (value) => !value?.trim() ? m.required : contentLength(value) <= limit || lengthMessages.tooLong;
  const count = (value, limit) => `${contentLength(value)} / ${limit} ${lengthMessages.count}`;
  useUnsavedChangesWarning({ isDirty, message: m.discard });

  async function load() {
    setStatus("loading");
    try {
      const data = await getAboutSettingsForEdit();
      const initial = defaults();
      reset({ ...initial, translations: Object.fromEntries(languages.map((language) => [language, Object.fromEntries(sections.map((section) => [section, Object.fromEntries(Object.entries(initial.translations[language][section]).map(([field, fallback]) => [field, data.translations?.[language]?.[section]?.[field] ?? fallback]))]))])), ...Object.fromEntries(sections.map((section) => [`${section}_media_id`, data.media_ids?.[section] ?? null])) });
      setImages(data.translations ? data.images ?? {} : Object.fromEntries(sections.map((section) => [section, assetUrl(defaultImages[section])])));
      setRemovedImages({});
      setStatus("ready");
    } catch { setStatus("error"); }
  }
  useEffect(() => {
    let active = true;
    getAboutSettingsForEdit().then((data) => {
      if (!active) return;
      const initial = defaults();
      reset({ ...initial, translations: Object.fromEntries(languages.map((language) => [language, Object.fromEntries(sections.map((section) => [section, Object.fromEntries(Object.entries(initial.translations[language][section]).map(([field, fallback]) => [field, data.translations?.[language]?.[section]?.[field] ?? fallback]))]))])), ...Object.fromEntries(sections.map((section) => [`${section}_media_id`, data.media_ids?.[section] ?? null])) });
      setImages(data.translations ? data.images ?? {} : Object.fromEntries(sections.map((section) => [section, assetUrl(defaultImages[section])])));
      setRemovedImages({});
      setStatus("ready");
    }).catch(() => { if (active) setStatus("error"); });
    return () => { active = false; };
  }, [reset]);

  async function save(values) {
    setServerErrors({});
    setMessage("");
    try {
      const data = await saveAboutSettings(values);
      reset(values);
      setImages(data.images ?? {});
      setRemovedImages({});
      toast.success(m.saved);
    } catch (error) {
      const apiError = getApiError(error);
      setServerErrors(apiError.errors);
      setMessage(apiError.message || m.failed);
      toast.error(apiError.message || m.failed);
    }
  }

  if (status === "loading") return <AboutSettingsLoading locale={locale} />;
  if (status === "error") return <EditorPage title={m.title} description={m.description}><div role="alert">{m.loadFailed} <Button onClick={() => void load()}>{m.retry}</Button></div></EditorPage>;

  return <EditorPage title={m.title} description={m.description} actions={<Button form="about-settings-form" type="submit" isLoading={isSubmitting} disabled={isSubmitting} loadingLabel={m.saving} startIcon={<Save className="size-4" />}>{m.save}</Button>}>
    <form id="about-settings-form" className="space-y-8" onSubmit={handleSubmit(save, () => setMessage(lengthMessages.invalid))} noValidate>
      {message && <div aria-live="polite" className="text-sm text-muted">{message}</div>}
      {sections.map((section, sectionIndex) => <div key={section} className="grid items-start gap-4 lg:grid-cols-12">
          <LocalizedEditorFields title={m.sections[sectionIndex]} showTabLabel={false} className="lg:col-span-8 xl:col-span-9" dir={locale === "en" ? "ltr" : "rtl"} tabLabel={m.language} description={(sectionDescriptions[locale] ?? sectionDescriptions.en)[sectionIndex]} errorLabel={lengthMessages.invalid} errorLocales={languages.filter((language) => Boolean(errors.translations?.[language]?.[section]) || Object.keys(serverErrors).some((key) => key.startsWith(`translations.${language}.${section}.`)))}>
            {({ locale: language }) => <div className="space-y-4">
              <Field label={m.titleField} required helpTextSize="counter" helpText={count(mediaIds.translations?.[language]?.[section]?.title, 80)} error={errors.translations?.[language]?.[section]?.title?.message || (serverErrors[`translations.${language}.${section}.title`] && lengthMessages.tooLong)}><Input {...register(`translations.${language}.${section}.title`, { validate: lengthRule(80) })} /></Field>
              <Field label={m.paragraph} required helpTextSize="counter" helpText={count(mediaIds.translations?.[language]?.[section]?.paragraph, section === "home" ? 350 : 500)} error={errors.translations?.[language]?.[section]?.paragraph?.message || (serverErrors[`translations.${language}.${section}.paragraph`] && lengthMessages.tooLong)}><Textarea rows={6} {...register(`translations.${language}.${section}.paragraph`, { validate: lengthRule(section === "home" ? 350 : 500) })} /></Field>
              {section === "home" && <div className="grid gap-4 sm:grid-cols-2">{[0, 1, 2, 3].map((index) => <Field key={index} label={`${m.item} ${index + 1}`} required helpTextSize="counter" helpText={count(mediaIds.translations?.[language]?.home?.benefits?.[index], 40)} error={errors.translations?.[language]?.home?.benefits?.[index]?.message || (serverErrors[`translations.${language}.home.benefits.${index}`] && lengthMessages.tooLong)}><Input {...register(`translations.${language}.home.benefits.${index}`, { validate: lengthRule(40) })} /></Field>)}</div>}
            </div>}
          </LocalizedEditorFields>
          <EditorSection className="lg:col-span-4 xl:col-span-3 lg:self-start">
            <FileField
              label={m.image}
              dir={locale === "en" ? "ltr" : "rtl"}
              messages={brandingMessages[locale]?.fileField}
              chooseMediaLabel={m.choose}
              previewAreaClassName="h-44"
              error={serverErrors[`${section}_media_id`]?.[0]}
              onChooseMedia={() => setPicker(section)}
              allowRemoveExisting={Boolean(mediaIds?.[`${section}_media_id`])}
              existingImageUrl={images[section]}
              value={{ file: null, media: null, removeExisting: Boolean(removedImages[section]) }}
              onChange={(value) => {
                if (value.removeExisting) {
                  setRemovedImages((current) => ({ ...current, [section]: { id: mediaIds?.[`${section}_media_id`] } }));
                  setValue(`${section}_media_id`, null, { shouldDirty: true });
                } else {
                  setValue(`${section}_media_id`, removedImages[section]?.id ?? null, { shouldDirty: true });
                  setRemovedImages((current) => ({ ...current, [section]: null }));
                }
              }}
            />
          </EditorSection>
      </div>)}
    </form>
    <MediaPickerDialog accept=".jpg,.jpeg,.png,.webp" maxSizeBytes={5 * 1024 * 1024} open={Boolean(picker)} onOpenChange={(open) => { if (!open) setPicker(null); }} locale={locale} dir={locale === "en" ? "ltr" : "rtl"} usable={(item) => ["image/jpeg", "image/png", "image/webp"].includes(item.mime_type)} onSelect={(item) => { if (picker) { setValue(`${picker}_media_id`, item.id, { shouldDirty: true }); setImages((current) => ({ ...current, [picker]: item.url })); setRemovedImages((current) => ({ ...current, [picker]: null })); } setPicker(null); }} />
  </EditorPage>;
}
