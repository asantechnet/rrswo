import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { httpClient, getApiError } from "../../api/httpClient";
import Button from "../../components/ui/Button";
import Dialog from "../../components/ui/Dialog";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import DropdownSelect from "../../components/ui/DropdownSelect";
import Skeleton from "../../components/ui/Skeleton";
import EditorPage from "../components/editor/EditorPage";
import EditorSection from "../components/editor/EditorSection";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";

const copy = {
  en: { title: "Email Configuration", description: "Manage the SMTP connection used for application email.", connection: "SMTP connection", host: "SMTP host", port: "SMTP port", encryption: "Encryption", username: "SMTP username", password: "SMTP password", sender: "Sender details", email: "Sender email address", name: "Sender name", passwordSaved: "A password is saved. Leave blank to keep it, or enter a replacement.", security: "Use SSL/TLS for port 465 or STARTTLS for port 587, according to your provider.", save: "Save configuration", saving: "Saving", saved: "Email configuration saved.", failed: "Could not save. Your edits are still here.", loadFailed: "Could not load email configuration.", retry: "Retry", undo: "Undo last save", undoTitle: "Restore previous configuration?", undoDescription: "This restores the previous settings and SMTP credentials. Passwords are never displayed. Undo clears the previous snapshot; it cannot be repeated until another save.", discardEdits: "Your unsaved edits will be discarded.", cancel: "Cancel", restore: "Restore", restoring: "Restoring", restored: "Previous configuration restored.", undoFailed: "Could not restore the previous configuration.", testTitle: "Test email", testHelp: "Uses saved settings. Server acceptance does not guarantee delivery.", recipient: "Recipient email", test: "Send test email", sending: "Sending", accepted: "The mail server accepted the test message.", testFailed: "The test could not be sent. Check the saved settings and try again.", throttled: "Too many tests. Try again later.", required: "This field is required.", invalid: "Check this value.", loading: "Loading email configuration" },
  fa: { title: "تنظیمات ایمیل", description: "اتصال SMTP مورد استفاده برای ایمیل‌های برنامه را مدیریت کنید.", connection: "اتصال SMTP", host: "میزبان SMTP", port: "درگاه SMTP", encryption: "رمزگذاری", username: "نام کاربری SMTP", password: "رمز عبور SMTP", sender: "مشخصات فرستنده", email: "ایمیل فرستنده", name: "نام فرستنده", passwordSaved: "رمز عبور ذخیره شده است. برای حفظ آن خالی بگذارید یا رمز جدید وارد کنید.", security: "طبق راهنمای ارائه‌دهنده از SSL/TLS برای درگاه ۴۶۵ یا STARTTLS برای ۵۸۷ استفاده کنید.", save: "ذخیره تنظیمات", saving: "در حال ذخیره", saved: "تنظیمات ایمیل ذخیره شد.", failed: "ذخیره انجام نشد؛ تغییرات شما باقی است.", loadFailed: "تنظیمات ایمیل بارگذاری نشد.", retry: "تلاش دوباره", undo: "بازگردانی آخرین ذخیره", undoTitle: "تنظیمات قبلی بازگردانده شود؟", undoDescription: "تنظیمات و اطلاعات ورود SMTP قبلی بازگردانده می‌شود. رمزها نمایش داده نمی‌شوند. پس از بازگردانی سابقه پاک می‌شود و تا ذخیره بعدی قابل تکرار نیست.", discardEdits: "تغییرات ذخیره‌نشده حذف می‌شود.", cancel: "انصراف", restore: "بازگردانی", restoring: "در حال بازگردانی", restored: "تنظیمات قبلی بازگردانده شد.", undoFailed: "بازگردانی تنظیمات انجام نشد.", testTitle: "ایمیل آزمایشی", testHelp: "از تنظیمات ذخیره‌شده استفاده می‌کند. پذیرش سرور رسیدن ایمیل را تضمین نمی‌کند.", recipient: "ایمیل گیرنده", test: "ارسال ایمیل آزمایشی", sending: "در حال ارسال", accepted: "سرور ایمیل پیام آزمایشی را پذیرفت.", testFailed: "ارسال آزمایشی انجام نشد. تنظیمات ذخیره‌شده را بررسی کنید.", throttled: "تعداد آزمایش‌ها زیاد است. بعداً تلاش کنید.", required: "این قسمت ضروری است.", invalid: "این مقدار را بررسی کنید.", loading: "در حال بارگذاری تنظیمات ایمیل" },
  ps: { title: "د برېښنالیک تنظیمات", description: "د پروګرام د برېښنالیک SMTP اړیکه تنظیم کړئ.", connection: "SMTP اړیکه", host: "SMTP کوربه", port: "SMTP درشل", encryption: "کوډونه", username: "SMTP کارن نوم", password: "SMTP پټنوم", sender: "د لېږونکي معلومات", email: "د لېږونکي برېښنالیک", name: "د لېږونکي نوم", passwordSaved: "پټنوم خوندي دی. د ساتلو لپاره یې تش پرېږدئ یا نوی پټنوم ولیکئ.", security: "د خدمت وړاندې کوونکي له لارښوونې سره سم د ۴۶۵ لپاره SSL/TLS او د ۵۸۷ لپاره STARTTLS وکاروئ.", save: "تنظیمات خوندي کړئ", saving: "خوندي کېږي", saved: "د برېښنالیک تنظیمات خوندي شول.", failed: "خوندي نه شول؛ بدلونونه مو پاتې دي.", loadFailed: "تنظیمات پورته نه شول.", retry: "بیا هڅه", undo: "وروستی خوندي کول بېرته واړوئ", undoTitle: "پخواني تنظیمات بېرته راوستل شي؟", undoDescription: "پخواني تنظیمات او SMTP د ننوتلو معلومات بېرته راځي. پټنومونه نه ښودل کېږي. وروسته پخوانی تاریخ پاکېږي او تر بل خوندي کولو نه تکرارېږي.", discardEdits: "ناخوندي بدلونونه به له منځه ولاړ شي.", cancel: "لغوه", restore: "بېرته راوستل", restoring: "بېرته راوستل کېږي", restored: "پخواني تنظیمات بېرته راوستل شول.", undoFailed: "تنظیمات بېرته رانه غلل.", testTitle: "ازمایښتي برېښنالیک", testHelp: "خوندي تنظیمات کاروي. د سرور منل رسېدل نه تضمینوي.", recipient: "د ترلاسه کوونکي برېښنالیک", test: "ازمایښتي برېښنالیک ولېږئ", sending: "لېږل کېږي", accepted: "سرور ازمایښتي پیغام ومانه.", testFailed: "ازموینه ونه لېږل شوه. خوندي تنظیمات وګورئ.", throttled: "ازموینې ډېرې دي. وروسته هڅه وکړئ.", required: "دا برخه اړینه ده.", invalid: "دا ارزښت وګورئ.", loading: "د برېښنالیک تنظیمات پورته کېږي" },
};
const empty = { host: "", port: "587", encryption: "tls", username: "", password: "", sender_email: "", sender_name: "" };

function FieldSkeleton({ className = "" }) {
  return <div className={`space-y-2 ${className}`}><Skeleton className="h-4 w-28" /><Skeleton className="h-10 w-full" /></div>;
}

export function EmailConfigurationLoading({ locale }) {
  const m = copy[locale] ?? copy.en;
  return (
    <EditorPage title={m.title} description={m.description} actions={<div className="flex flex-wrap gap-2"><Skeleton className="h-10 w-32" /><Skeleton className="h-10 w-36" /></div>}>
      <div aria-busy="true" role="status" className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <span className="sr-only">{m.loading}</span>
        <div className="space-y-5">
          <EditorSection>
            <div className="border-b border-border pb-4"><Skeleton className="h-5 w-36" /><Skeleton className="mt-2 h-4 w-full max-w-lg" /></div>
            <div className="grid gap-5 pt-5 sm:grid-cols-2">
              {[0, 1, 2, 3].map((index) => <FieldSkeleton key={index} />)}
              <FieldSkeleton className="sm:col-span-2" />
            </div>
          </EditorSection>
          <EditorSection>
            <div className="border-b border-border pb-4"><Skeleton className="h-5 w-36" /></div>
            <div className="grid gap-5 pt-5 sm:grid-cols-2"><FieldSkeleton /><FieldSkeleton /></div>
          </EditorSection>
        </div>
        <EditorSection>
          <div className="border-b border-border pb-4"><Skeleton className="h-5 w-28" /><Skeleton className="mt-2 h-4 w-full" /><Skeleton className="mt-1 h-4 w-4/5" /></div>
          <div className="space-y-4 pt-5"><FieldSkeleton /><Skeleton className="h-10 w-36" /></div>
        </EditorSection>
      </div>
    </EditorPage>
  );
}
export default function EmailConfigurationPage({ locale }) {
  const m = copy[locale] ?? copy.en;
  const [status, setStatus] = useState("loading");
  const [meta, setMeta] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [undoOpen, setUndoOpen] = useState(false);
  const [undoing, setUndoing] = useState(false);
  const [recipient, setRecipient] = useState("");
  const [recipientDirty, setRecipientDirty] = useState(false);
  const [testError, setTestError] = useState("");
  const [testing, setTesting] = useState(false);
  const { control, register, handleSubmit, reset, formState: { errors, isDirty, isSubmitting } } = useForm({ defaultValues: empty });
  useUnsavedChangesWarning({ isDirty });
  useUnsavedChangesWarning({ isDirty: recipientDirty });
  function apply(data) { setMeta(data); reset({ ...empty, ...data.settings, username: data.settings?.username ?? "", password: "" }); setServerErrors({}); }
  async function load() { setStatus("loading"); try { const { data } = await httpClient.get("/email-configuration"); apply(data); setStatus("ready"); } catch { setStatus("error"); } }
  useEffect(() => { let active = true; httpClient.get("/email-configuration").then(({ data }) => { if (active) { setMeta(data); reset({ ...empty, ...data.settings, username: data.settings?.username ?? "", password: "" }); setStatus("ready"); } }).catch(() => { if (active) setStatus("error"); }); return () => { active = false; }; }, [reset]);
  async function save(values) { setServerErrors({}); try { const { data } = await httpClient.put("/email-configuration", values); apply(data); toast.success(m.saved); } catch (error) { setServerErrors(getApiError(error).errors); toast.error(m.failed); } }
  async function undo() { setUndoing(true); try { const { data } = await httpClient.post("/email-configuration/undo"); apply(data); setUndoOpen(false); toast.success(m.restored); } catch { toast.error(m.undoFailed); } finally { setUndoing(false); } }
  async function sendTest(event) { event.preventDefault(); setTestError(""); setTesting(true); try { await httpClient.post("/email-configuration/test", { recipient }); setRecipientDirty(false); toast.success(m.accepted); } catch (error) { const api = getApiError(error); setTestError(api.status === 422 ? m.invalid : api.status === 429 ? m.throttled : m.testFailed); } finally { setTesting(false); } }
  if (status === "loading") return <EmailConfigurationLoading locale={locale} />;
  if (status === "error") return <EditorPage title={m.title}><div role="alert">{m.loadFailed} <Button onClick={load}>{m.retry}</Button></div></EditorPage>;
  const fieldError = (key) => errors[key]?.message || (serverErrors[key] ? m.invalid : "");
  return <EditorPage title={m.title} description={m.description} actions={<div className="flex flex-wrap gap-2"><Button variant="outline" disabled={!meta.has_previous || isSubmitting || undoing} onClick={() => setUndoOpen(true)}>{m.undo}</Button><Button form="email-config-form" type="submit" isLoading={isSubmitting} loadingLabel={m.saving}>{m.save}</Button></div>}>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <form id="email-config-form" className="space-y-5" onSubmit={handleSubmit(save)} noValidate>
        <EditorSection title={m.connection} description={m.security}><div className="grid gap-5 sm:grid-cols-2">
          <Field label={m.host} required error={fieldError("host")}><Input dir="ltr" autoComplete="off" {...register("host", { required: m.required })} /></Field>
          <Field label={m.port} required error={fieldError("port")}><Input dir="ltr" type="number" min="1" max="65535" {...register("port", { required: m.required, min: { value: 1, message: m.invalid }, max: { value: 65535, message: m.invalid } })} /></Field>
          <Controller name="encryption" control={control} render={({ field }) => <Field label={m.encryption} required error={fieldError("encryption")}><DropdownSelect dir={locale === "en" ? "ltr" : "rtl"} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} ref={field.ref} options={[{ value: "ssl", label: "SSL/TLS" }, { value: "tls", label: "STARTTLS" }]} /></Field>} />
          <Field label={m.username} error={fieldError("username")}><Input dir="ltr" autoComplete="off" {...register("username")} /></Field>
          <div className="sm:col-span-2"><Field label={m.password} helpText={meta.has_password ? m.passwordSaved : undefined} error={fieldError("password")}><Input dir="ltr" type="password" autoComplete="new-password" {...register("password")} /></Field></div>
        </div></EditorSection>
        <EditorSection title={m.sender}><div className="grid gap-5 sm:grid-cols-2"><Field label={m.email} required error={fieldError("sender_email")}><Input dir="ltr" type="email" {...register("sender_email", { required: m.required })} /></Field><Field label={m.name} required error={fieldError("sender_name")}><Input {...register("sender_name", { required: m.required })} /></Field></div></EditorSection>
      </form>
      <EditorSection title={m.testTitle} description={m.testHelp}><form onSubmit={sendTest} className="space-y-4"><Field label={m.recipient} required error={testError}><Input dir="ltr" type="email" value={recipient} onChange={(event) => { setRecipient(event.target.value); setRecipientDirty(Boolean(event.target.value.trim())); }} /></Field><Button type="submit" disabled={!meta.settings} isLoading={testing} loadingLabel={m.sending}>{m.test}</Button></form></EditorSection>
    </div>
    <Dialog open={undoOpen} onOpenChange={setUndoOpen} title={m.undoTitle} description={`${m.undoDescription}${isDirty ? ` ${m.discardEdits}` : ""}`} dir={locale === "en" ? "ltr" : "rtl"} closeLabel={m.cancel}><div className="flex flex-wrap justify-end gap-2"><Button variant="outline" onClick={() => setUndoOpen(false)} disabled={undoing}>{m.cancel}</Button><Button onClick={undo} isLoading={undoing} loadingLabel={m.restoring}>{m.restore}</Button></div></Dialog>
  </EditorPage>;
}
