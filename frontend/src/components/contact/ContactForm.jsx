import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { MessageCircle, Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { assetUrl } from "../../config/site";
import Button from "../ui/Button";
import Field from "../ui/Field";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";

const whatsappNumber = "93794330304";

export default function ContactForm() {
  const { t } = useTranslation();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({ defaultValues: { subject: "general" } });

  useEffect(() => {
    if (!isSubmitted) return undefined;
    const timeoutId = window.setTimeout(() => setIsSubmitted(false), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [isSubmitted]);

  function onSubmit(data) {
    const message = [
      t("contact.whatsappGreeting"),
      "",
      `*${t("contact.fullName")}:* ${data.fullName}`,
      `*${t("contact.phone")}:* ${data.phone}`,
      `*${t("contact.email")}:* ${data.email}`,
      `*${t("contact.subject")}:* ${t(`contact.subjectOptions.${data.subject}`)}`,
      `*${t("contact.message")}:* ${data.message || t("contact.notProvided")}`,
    ].join("\n");

    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    setIsSubmitted(true);
    reset();
  }

  const inputClass = (hasError) => `w-full rounded-md border bg-white px-4 py-3 text-sm text-ink shadow-sm outline-none transition-[box-shadow,border-color] duration-200 placeholder:text-muted/75 sm:text-base ${hasError ? "border-red-500 hover:border-red-500 hover:ring-2 hover:ring-red-500/15 focus:border-red-500 focus:ring-4 focus:ring-red-500/15" : "border-border hover:border-transparent hover:ring-2 hover:ring-brand-secondary/15 focus:border-transparent focus:ring-4 focus:ring-brand-secondary/15"}`;

  return (
    <section className="bg-surface-muted px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl rounded-lg bg-[#edf2ff] p-4 sm:p-6 lg:p-12">
        <div className="grid items-stretch gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="relative min-h-80 overflow-hidden rounded-lg border border-brand-primary/10 bg-brand-primary shadow-card lg:col-span-5 lg:min-h-full">
            <img src={assetUrl("media/contact.png")} alt={t("contact.imageAlt")} className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-primary/80 via-brand-primary/10 to-transparent" />
            <div className="absolute bottom-4 start-4 end-4 rounded-lg border border-white/50 bg-white/90 p-4 shadow-sm backdrop-blur-md">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-secondary text-white"><MessageCircle className="size-5" aria-hidden="true" /></span>
                <div>
                  <h3 className="font-heading text-sm font-bold text-ink">{t("contact.imageCalloutTitle")}</h3>
                  <p className="mt-0.5 text-xs leading-5 text-muted">{t("contact.imageCalloutText")}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-brand-primary/10 bg-white p-6 shadow-card sm:p-8 lg:col-span-7 lg:p-10">
            <form className="space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t("contact.fullName")} error={errors.fullName?.message}>
                  <Input autoComplete="name" className={inputClass(errors.fullName)} error={Boolean(errors.fullName)} placeholder={t("contact.fullNamePlaceholder")} {...register("fullName", { required: t("contact.nameError") })} />
                </Field>
                <Field label={t("contact.phone")} error={errors.phone?.message}>
                  <Input type="tel" autoComplete="tel" className={inputClass(errors.phone)} dir="ltr" error={Boolean(errors.phone)} placeholder="+93 79 433 0304" {...register("phone", { required: t("contact.phoneError"), minLength: { value: 9, message: t("contact.phoneInvalid") } })} />
                </Field>
                <Field label={t("contact.email")} error={errors.email?.message}>
                  <Input type="email" autoComplete="email" className={inputClass(errors.email)} dir="ltr" error={Boolean(errors.email)} placeholder="name@example.com" {...register("email", { required: t("contact.emailError"), pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t("contact.emailInvalid") } })} />
                </Field>
                <Field label={t("contact.subject")} error={errors.subject?.message}>
                  <select className={inputClass(errors.subject)} {...register("subject", { required: t("contact.subjectError") })}>
                    {Object.keys(t("contact.subjectOptions", { returnObjects: true })).map((subject) => <option key={subject} value={subject}>{t(`contact.subjectOptions.${subject}`)}</option>)}
                  </select>
                </Field>
              </div>
              <Field label={<>{t("contact.message")}<span className="ms-1 font-normal text-muted">({t("contact.optional")})</span></>} error={errors.message?.message}>
                <Textarea rows="5" className={inputClass(errors.message)} error={Boolean(errors.message)} placeholder={t("contact.messagePlaceholder")} {...register("message")} />
              </Field>
              <div className="pt-1">
                <Button type="submit" variant="unstyled" size="none" className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-brand-secondary px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-primary/25 transition hover:bg-white hover:text-brand-primary focus-visible:outline-white sm:w-auto sm:px-7">
                  <span>{t("contact.submit")}</span><Send className="size-4 rtl:-scale-x-100" aria-hidden="true" />
                </Button>
              </div>
              {isSubmitted && <p className="rounded-md bg-green-50 px-4 py-3 text-sm font-medium text-green-800" role="status">{t("contact.successMessage")}</p>}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
