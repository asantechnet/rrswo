import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { footerContent } from "../../content/footerContent";
import { pageBySlug } from "../../config/site";
import { localizedPath } from "../../lib/localizedPath";
import { phoneDigits, socialNetworks, useFooterSettings } from "../../content/footerSettingsContext";
import Skeleton from "../ui/Skeleton";
import Button from "../ui/Button";
import Input from "../ui/Input";
import RrswoLogo from "../brand/RrswoLogo";

const exploreLinks = [pageBySlug[""], pageBySlug["about-us"], pageBySlug["projects/completed"], pageBySlug["success-story"], pageBySlug.reports];
const quickLinks = [pageBySlug.activities, pageBySlug.blog, pageBySlug.jobs, pageBySlug["contact-us"], pageBySlug.policies];

function FooterLinks({ items, locale }) {
  const { t } = useTranslation();

  return (
    <ul className="ms-4 list-disc space-y-2 text-base marker:text-brand-secondary lg:space-y-3">
      {items.map((item) => (
        <li key={item.key}>
          <Link
            className="text-ink transition-colors duration-200 hover:text-brand-primary"
            to={localizedPath(locale, item.slug)}
          >
            {t(`navigation.${item.key}`)}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Footer({ locale }) {
  const content = footerContent[locale] ?? footerContent.en;
  const { t } = useTranslation();
  const { settings, status } = useFooterSettings();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const whatsappNumber = phoneDigits(settings?.whatsapp_phone);

  function requestUpdates({ phone }) {
    if (status !== "ready" || !whatsappNumber) return;
    const message = `${content.newsletterMessage} ${phone.trim()}`;
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <footer className="relative space-y-6 bg-surface-muted px-4 pb-6 pt-20 sm:px-6 md:space-y-8 md:px-8 md:pb-8 md:pt-12 lg:px-16 lg:pb-10 lg:pt-20 xl:px-20 xl:pt-24">
      <div className="absolute -top-12 left-1/2 flex w-[calc(100%-2rem)] -translate-x-1/2 items-center justify-center text-white sm:w-auto md:-top-9 lg:-top-8">
        <form
          className="flex w-full flex-col items-center gap-3 rounded-2xl bg-brand-primary p-4 shadow-lg shadow-brand-primary/15 sm:w-auto lg:flex-row lg:gap-10"
          noValidate
          onSubmit={handleSubmit(requestUpdates)}
        >
          <p className="shrink-0 text-center text-sm font-medium sm:text-base">
            {content.newsletterTitle}
          </p>
          <div className="w-full min-w-0 sm:w-72 lg:flex-none">
            <div className="relative">
            <label className="sr-only" htmlFor={`footer-phone-${locale}`}>
              {content.newsletterPlaceholder}
            </label>
            <Input
              className={`w-full rounded-lg border border-transparent bg-white py-2 text-left text-sm text-ink outline-none ring-brand-secondary transition-shadow duration-200 hover:ring-2 focus:ring-2 ${locale === "en" ? "pl-3 pr-24 placeholder:text-left" : "pl-24 pr-3 placeholder:text-right"}`}
              id={`footer-phone-${locale}`}
              autoComplete="tel"
              dir="ltr"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? `footer-phone-error-${locale}` : undefined}
              required
              placeholder={content.newsletterPlaceholder}
              type="tel"
              {...register("phone", { validate: (value) => {
                const digits = phoneDigits(value);
                return /^\+?[0-9 ()-]+$/.test(value ?? "") && digits.length >= 8 && digits.length <= 15 || content.newsletterPhoneError;
              } })}
            />
            <Button
              className="absolute end-1 top-1/2 -translate-y-1/2 rounded-md bg-brand-secondary px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-secondary-hover)] focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-brand-primary disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={status !== "ready" || !whatsappNumber}
              aria-label={content.newsletterAction}
              size="none"
              variant="unstyled"
            >
              {content.newsletterButton}
            </Button>
            </div>
            {errors.phone && <p id={`footer-phone-error-${locale}`} role="alert" className="mt-1 text-xs text-white">{errors.phone.message}</p>}
            {status === "error" && <p role="status" className="mt-1 text-xs text-white">{content.newsletterUnavailable}</p>}
          </div>
        </form>
      </div>

      <div className="flex flex-col items-start gap-12 lg:flex-row lg:justify-between lg:gap-10">
        <div className="space-y-2 lg:space-y-5">
          <h2 className="text-h3 font-medium text-ink">
            {content.exploreTitle}
          </h2>
          <FooterLinks items={exploreLinks} locale={locale} />
        </div>

        <div className="flex flex-col space-y-6 lg:items-center lg:justify-center lg:space-y-5">
          <Link aria-label="RRSWO home" to={localizedPath(locale)}>
            <RrswoLogo className="w-32 xl:w-36" />
          </Link>
          <p className="max-w-md text-base text-ink lg:text-center lg:text-xl">
            {status === "loading" ? <Skeleton className="inline-block h-6 w-64 max-w-full" /> : status === "error" && !settings ? <span role="status">{locale === "en" ? "Footer information could not be loaded." : locale === "fa" ? "اطلاعات پاورقی بارگذاری نشد." : "د پاورقۍ معلومات پورته نه شول."}</span> : settings?.translations?.[locale]?.description}
          </p>
          {(settings?.phone || settings?.email) && (
            <div className="flex flex-col gap-3 text-sm text-ink lg:items-center lg:gap-1">
              {settings.phone && (
                <p>{t("contact.ways.phoneTitle")}: {" "}<a className="text-brand-primary hover:underline" dir="ltr" href={`tel:+${phoneDigits(settings.phone)}`}>{settings.phone}</a></p>
              )}
              {settings.email && (
                <p>{t("contact.ways.emailTitle")}: {" "}<a className="break-all text-brand-primary hover:underline" dir="ltr" href={`mailto:${settings.email}`}>{settings.email}</a></p>
              )}
            </div>
          )}
          <ul aria-busy={status === "loading"} className="flex min-h-8 items-center gap-2 text-white lg:text-lg">
            {status === "loading" && <li><Skeleton className="h-8 w-32" /></li>}
            {socialNetworks.filter(({ key }) => settings?.[key]).map(({ key, label, iconUrl }) => (
              <li
                className="group rounded-full bg-brand-primary p-2 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:bg-brand-secondary hover:shadow-md hover:shadow-brand-secondary/30"
                key={label}
              >
                <a
                  aria-label={label}
                  className="block rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
                  href={settings[key]}
                  target="_blank" rel="noopener noreferrer"
                >
                  <img
                    alt=""
                    className="size-[1.125rem] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6"
                    height="18"
                    src={iconUrl}
                    width="18"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2 lg:space-y-5">
          <h2 className="text-h3 font-medium text-ink">
            {content.quickLinksTitle}
          </h2>
          <FooterLinks items={quickLinks} locale={locale} />
        </div>
      </div>

      <hr className="border-ink/15" />

      <div className="flex flex-col items-center justify-between gap-2 text-center text-xs text-ink sm:text-sm md:flex-row md:text-start md:text-base">
        <p>
          © {new Date().getFullYear()} {content.rrswo}. {content.copyright}
        </p>
        <p>
          {content.developedBy}{" "}
          <a
            className="font-semibold text-brand-primary underline decoration-brand-secondary/0 underline-offset-4 transition-all duration-200 hover:text-brand-secondary hover:decoration-brand-secondary focus:outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-brand-secondary"
            href="https://asantech.net"
            rel="noreferrer"
            target="_blank"
          >
            Asan Tech
          </a>
        </p>
      </div>
    </footer>
  );
}
