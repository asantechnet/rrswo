import { Mail, MapPin, Phone } from "lucide-react";
import { useTranslation } from "react-i18next";
import { socialNetworks, useFooterSettings, phoneDigits } from "../../content/footerSettingsContext";
import Skeleton from "../ui/Skeleton";

export default function ContactWays() {
  const { t, i18n } = useTranslation();
  const { settings, status } = useFooterSettings();
  const locale = ["en", "fa", "ps"].includes(i18n.resolvedLanguage) ? i18n.resolvedLanguage : "en";
  const loading = <Skeleton className="inline-block h-5 w-28" />;
  const ways = [
    { id: "phone", title: t("contact.ways.phoneTitle"), Icon: Phone, content: status === "loading" ? loading : settings?.phone && <a href={`tel:+${phoneDigits(settings.phone)}`} dir="ltr" className="transition hover:text-brand-primary focus-visible:outline focus-visible:outline-2">{settings.phone}</a> },
    { id: "email", title: t("contact.ways.emailTitle"), Icon: Mail, content: status === "loading" ? loading : settings?.email && <a href={`mailto:${settings.email}`} dir="ltr" className="transition hover:text-brand-primary focus-visible:outline focus-visible:outline-2">{settings.email}</a> },
    { id: "address", title: t("contact.ways.addressTitle"), Icon: MapPin, content: status === "loading" ? loading : <p>{settings?.translations?.[locale]?.address}</p> },
  ];

  return <section className="px-4 pb-20 pt-12 sm:px-6 lg:px-8 lg:pb-28 lg:pt-20" aria-labelledby="contact-ways-title">
    <div className="mx-auto grid max-w-7xl items-stretch gap-6 lg:grid-cols-12">
      <div className="order-2 flex flex-col gap-6 lg:order-1 lg:col-span-8 xl:col-span-9">
        {status === "error" && <p role="alert">{locale === "en" ? "Contact details could not be loaded." : locale === "fa" ? "اطلاعات تماس بارگذاری نشد." : "د اړیکې معلومات پورته نه شول."}</p>}
        <div className="grid gap-10 pt-6 sm:grid-cols-3 sm:gap-6">
          {ways.map(({ id, title, Icon, content }) => <article key={id} className="relative flex flex-col items-center rounded-lg border border-border bg-white px-6 pb-7 pt-12 text-center shadow-card sm:px-4 lg:px-6 lg:pb-10 lg:pt-16">
            <span className="absolute -top-6 flex size-12 items-center justify-center rounded-full border-2 border-dashed border-[#dce5ff] bg-brand-primary text-white shadow-md lg:size-16"><Icon className="size-5 lg:size-7" aria-hidden="true" /></span>
            <h3 className="font-heading text-h4 font-bold text-ink">{title}</h3>
            <div className="mt-3 text-sm leading-6 text-muted sm:text-base">{content}</div>
          </article>)}
        </div>
        <div className="flex flex-col items-center justify-between gap-4 rounded-lg border border-[#dce5ff] bg-[#edf2ff] p-4 text-center sm:flex-row sm:px-8 sm:text-start">
          <p className="text-sm font-medium text-ink sm:text-base">{t("contact.ways.followSocial")}</p>
          <ul className="flex items-center gap-2 text-white">
            {socialNetworks.filter(({ key }) => settings?.[key]).map(({ key, label, iconUrl }) => <li className="group rounded-full bg-brand-primary p-2 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:bg-brand-secondary hover:shadow-md hover:shadow-brand-secondary/30" key={label}>
              <a aria-label={label} className="block rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2" href={settings[key]} target="_blank" rel="noopener noreferrer">
                <img alt="" className="size-[1.125rem] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6" height="18" src={iconUrl} width="18" />
              </a>
            </li>)}
          </ul>
        </div>
      </div>
      <div className="order-1 flex min-h-48 flex-col items-center justify-center overflow-hidden rounded-lg bg-brand-primary p-8 text-center text-white shadow-card lg:order-2 lg:col-span-4 xl:col-span-3">
        <p className="text-xl font-extrabold leading-tight sm:text-2xl">{t("contact.ways.title")}</p>
        <h2 id="contact-ways-title" className="mt-2 font-heading text-h3 font-extrabold leading-tight">{t("contact.ways.organization")}</h2>
      </div>
    </div>
  </section>;
}
