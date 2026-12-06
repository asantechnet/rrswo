import { contentLength } from "../components/editor/contentLength";
import { heroMessages } from "../../content/homeHeroMessages";
import { useCallback, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Save } from "lucide-react";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";
import Skeleton from "../../components/ui/Skeleton";
import { assetUrl } from "../../config/site";
import { testimonialContent } from "../../content/testimonialContent";
import { homeBannerContent } from "../../content/homeBannerContent";
import { getSectionSettings, saveSectionSettings } from "../../content/sectionSettingsApi";
import { getApiError } from "../../api/httpClient";
import EditorPage from "../components/editor/EditorPage";
import EditorSection from "../components/editor/EditorSection";
import LocalizedEditorFields from "../components/editor/LocalizedEditorFields";
import FileField from "../components/editor/FileField";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";
import { brandingMessages } from "../branding/brandingMessages";
import MediaPickerDialog from "../media/MediaPickerDialog";

const languages = ["en", "fa", "ps"];
const copy = {
  en: { testimonial: "Testimonial", banner: "Banner", testimonialDescription: "Edit the testimonial shown on the Home page.", bannerDescription: "Edit the shared banner shown on Home and Jobs.", language: "Content language", help: "Edit each language, then save all translations together.", quote: "Message", name: "Person’s name", role: "Role or description", title: "Title", description: "Description", image: "Image", choose: "Choose from Media Library", save: "Save changes", saving: "Saving", saved: "Changes saved", failed: "Could not save changes", loadFailed: "Could not load content", retry: "Retry", required: "This field is required", discard: "You have unsaved changes. Leave this page?", loading: "Loading", invalid: "Check the fields marked in each language." },
  fa: { testimonial: "دیدگاه", banner: "بنر", testimonialDescription: "دیدگاه صفحه خانه را ویرایش کنید.", bannerDescription: "بنر مشترک صفحه خانه و فرصت‌های شغلی را ویرایش کنید.", language: "زبان محتوا", help: "هر زبان را ویرایش کرده و همه ترجمه‌ها را با هم ذخیره کنید.", quote: "پیام", name: "نام شخص", role: "نقش یا توضیحات", title: "عنوان", description: "توضیحات", image: "تصویر", choose: "انتخاب از کتابخانه رسانه", save: "ذخیره تغییرات", saving: "در حال ذخیره", saved: "تغییرات ذخیره شد", failed: "ذخیره تغییرات انجام نشد", loadFailed: "بارگذاری محتوا انجام نشد", retry: "تلاش دوباره", required: "این قسمت ضروری است", discard: "تغییرات ذخیره نشده دارید. صفحه را ترک می‌کنید؟", loading: "در حال بارگذاری", invalid: "قسمت‌های مشخص‌شده در هر زبان را بررسی کنید." },
  ps: { testimonial: "د ګډونوالو خبرې", banner: "بنر", testimonialDescription: "د کور پاڼې د ګډونوال خبرې سمې کړئ.", bannerDescription: "د کور او دندو پاڼو ګډ بنر سم کړئ.", language: "د منځپانګې ژبه", help: "هره ژبه سمه کړئ او ټولې ژباړې یوځای خوندي کړئ.", quote: "پیغام", name: "د شخص نوم", role: "دنده یا تشریح", title: "سرلیک", description: "تشریح", image: "انځور", choose: "له رسنیو کتابتون څخه غوره کړئ", save: "بدلونونه خوندي کړئ", saving: "خوندي کېږي", saved: "بدلونونه خوندي شول", failed: "بدلونونه خوندي نه شول", loadFailed: "منځپانګه پورته نه شوه", retry: "بیا هڅه", required: "دا برخه اړینه ده", discard: "ناخوندي بدلونونه لرئ. پاڼه پرېږدئ؟", loading: "پورته کېږي", invalid: "په هره ژبه کې نښه شوې برخې وګورئ." },
};

function defaults(section) {
  return {
    translations: Object.fromEntries(languages.map((language) => {
      const source = section === "testimonial" ? testimonialContent[language] : homeBannerContent.content[language];
      const fields = section === "testimonial" ? ["quote", "name", "role"] : ["title", "description"];
      return [language, Object.fromEntries(fields.map((field) => [field, source[field]]))];
    })),
    ...(section === "banner" ? { media_id: null } : {}),
  };
}

function SectionSettingsLoading({ title, description, label, banner }) {
  const field = (height, className = "") => <div className={`space-y-2 ${className}`}><Skeleton className="h-4 w-24" /><Skeleton className={`w-full ${height}`} /></div>;
  return <EditorPage title={title} description={description} actions={<Skeleton className="h-10 w-36" />}>
    <div aria-busy="true" role="status" className={banner ? "grid items-start gap-4 lg:grid-cols-12" : ""}>
      <span className="sr-only">{label}</span>
      <div className={`rounded-lg border border-border bg-white p-4 shadow-card sm:p-6 ${banner ? "lg:col-span-8 xl:col-span-9" : ""}`}>
        <div className="border-b border-border pb-4"><Skeleton className="h-5 w-36" /><Skeleton className="mt-1 h-4 w-full max-w-md" /><div className="mt-4 grid grid-cols-3 gap-2 rounded-md border border-border bg-surface-muted p-1">{languages.map((language) => <Skeleton key={language} className="h-10 w-full" />)}</div></div>
        <div className="grid gap-4 pt-5 md:grid-cols-2">{banner ? <>{field("h-10", "md:col-span-2")}{field("h-40", "md:col-span-2")}</> : <>{field("h-40", "md:col-span-2")}{field("h-10")}{field("h-10")}</>}</div>
      </div>
      {banner && <EditorSection className="lg:col-span-4 xl:col-span-3">{field("h-40")}</EditorSection>}
    </div>
  </EditorPage>;
}

export default function SectionSettingsPage({ locale, section }) {
  const m = copy[locale] ?? copy.en;
  const lengthMessages = heroMessages[locale] ?? heroMessages.en;
  const banner = section === "banner";
  const [status, setStatus] = useState("loading");
  const [image, setImage] = useState(null);
  const [removed, setRemoved] = useState(null);
  const [picker, setPicker] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [message, setMessage] = useState("");
  const { register, handleSubmit, reset, setValue, control, formState: { errors, isDirty, isSubmitting } } = useForm({ defaultValues: defaults(section), shouldFocusError: false });
  const values = useWatch({ control });
  const mediaId = values.media_id;
  useUnsavedChangesWarning({ isDirty, message: m.discard });
  const load = useCallback(async () => {
    try {
      const data = await getSectionSettings(section, true);
      const initial = defaults(section);
      reset({ ...initial, translations: Object.fromEntries(languages.map((language) => [language, Object.fromEntries(Object.keys(initial.translations[language]).map((field) => [field, data.translations?.[language]?.[field] ?? initial.translations[language][field]]))])), ...(banner ? { media_id: data.media_id ?? null } : {}) });
      setImage(data.image ?? assetUrl(homeBannerContent.image));
      setRemoved(null);
      setStatus("ready");
    } catch { setStatus("error"); }
  }, [banner, reset, section]);
  useEffect(() => {
    let active = true;
    getSectionSettings(section, true).then((data) => {
      if (!active) return;
      const initial = defaults(section);
      reset({ ...initial, translations: Object.fromEntries(languages.map((language) => [language, Object.fromEntries(Object.keys(initial.translations[language]).map((field) => [field, data.translations?.[language]?.[field] ?? initial.translations[language][field]]))])), ...(banner ? { media_id: data.media_id ?? null } : {}) });
      setImage(data.image ?? assetUrl(homeBannerContent.image));
      setRemoved(null);
      setStatus("ready");
    }).catch(() => { if (active) setStatus("error"); });
    return () => { active = false; };
  }, [banner, reset, section]);

  async function save(values) {
    setServerErrors({}); setMessage("");
    try {
      const data = await saveSectionSettings(section, values);
      reset(values); setImage(data.image ?? assetUrl(homeBannerContent.image)); setRemoved(null);
      toast.success(m.saved);
    } catch (error) {
      const apiError = getApiError(error);
      setServerErrors(apiError.errors ?? {}); setMessage(apiError.message || m.failed); toast.error(apiError.message || m.failed);
    }
  }
  const description = banner ? m.bannerDescription : m.testimonialDescription;
  if (status === "loading") return <SectionSettingsLoading title={m[section]} description={description} label={m.loading} banner={banner} />;
  if (status === "error") return <EditorPage title={m[section]} description={description}><div role="alert">{m.loadFailed} <Button onClick={() => { setStatus("loading"); void load(); }}>{m.retry}</Button></div></EditorPage>;
  const fields = banner ? ["title", "description"] : ["quote", "name", "role"];
  return <EditorPage title={m[section]} description={description} actions={<Button form="section-settings-form" type="submit" isLoading={isSubmitting} disabled={isSubmitting} loadingLabel={m.saving} startIcon={<Save className="size-4" />}>{m.save}</Button>}>
    <form id="section-settings-form" className="space-y-8" onSubmit={handleSubmit(save, () => setMessage(m.invalid))} noValidate>
      {message && <div aria-live="polite" className="text-sm text-muted">{message}</div>}
      <div className={banner ? "grid items-start gap-4 lg:grid-cols-12" : ""}>
        <LocalizedEditorFields title={m[section]} showTabLabel={false} className={banner ? "lg:col-span-8 xl:col-span-9" : ""} dir={locale === "en" ? "ltr" : "rtl"} tabLabel={m.language} description={m.help} errorLabel={m.invalid} errorLocales={languages.filter((language) => Boolean(errors.translations?.[language]) || Object.keys(serverErrors).some((key) => key.startsWith(`translations.${language}.`)))}>
          {({ locale: language }) => <div className="grid gap-4 md:grid-cols-2">{fields.map((field) => {
            const path = `translations.${language}.${field}`;
            const long = field === "quote" || field === "description";
            const limit = (banner ? { title: 80, description: 150 } : { quote: 350, name: 60, role: 80 })[field];
            const length = contentLength(values.translations?.[language]?.[field]);
            const props = register(path, { validate: (value) => !value?.trim() ? m.required : contentLength(value) <= limit || lengthMessages.tooLong });
            return <div key={field} className={banner || field === "quote" ? "md:col-span-2" : ""}><Field label={m[field]} required helpTextSize="counter" helpText={`${length} / ${limit} ${lengthMessages.count}`} error={errors.translations?.[language]?.[field]?.message || (serverErrors[path] && lengthMessages.tooLong)}>{long ? <Textarea rows={6} disabled={isSubmitting} {...props} /> : <Input disabled={isSubmitting} {...props} />}</Field></div>;
          })}</div>}
        </LocalizedEditorFields>
        {banner && <EditorSection className="lg:col-span-4 xl:col-span-3"><FileField label={m.image} dir={locale === "en" ? "ltr" : "rtl"} messages={brandingMessages[locale]?.fileField} chooseMediaLabel={m.choose} previewAreaClassName="h-44" error={serverErrors.media_id?.[0]} onChooseMedia={() => setPicker(true)} disabled={isSubmitting} allowRemoveExisting={Boolean(mediaId)} existingImageUrl={image} value={{ file: null, media: null, removeExisting: Boolean(removed) }} onChange={(value) => { if (value.removeExisting) { setRemoved({ id: mediaId }); setValue("media_id", null, { shouldDirty: true }); } else { setValue("media_id", removed?.id ?? null, { shouldDirty: true }); setRemoved(null); } }} /></EditorSection>}
      </div>
    </form>
    {banner && <MediaPickerDialog accept=".jpg,.jpeg,.png,.webp" maxSizeBytes={5 * 1024 * 1024} open={picker} onOpenChange={setPicker} locale={locale} dir={locale === "en" ? "ltr" : "rtl"} usable={(item) => ["image/jpeg", "image/png", "image/webp"].includes(item.mime_type)} onSelect={(item) => { setValue("media_id", item.id, { shouldDirty: true }); setImage(item.url); setRemoved(null); setPicker(false); }} />}
  </EditorPage>;
}
