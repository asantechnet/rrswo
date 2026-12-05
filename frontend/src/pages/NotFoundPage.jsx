import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Compass, Home, Mail } from "lucide-react";
import { localizedPath } from "../lib/localizedPath";

const recoveryCopy = {
  en: {
    message: "This page isn't available.",
  },
  fa: {
    message: "این صفحه در دسترس نیست.",
  },
  ps: {
    message: "دا پاڼه شتون نه لري.",
  },
};

export default function NotFoundPage({ locale }) {
  const { t } = useTranslation();
  const copy = recoveryCopy[locale] ?? recoveryCopy.en;

  return (
    <main className="relative isolate grid min-h-svh place-items-center overflow-hidden bg-surface-muted px-5 py-6 sm:px-8">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute -start-36 top-12 size-80 rounded-full bg-brand-secondary/10 blur-3xl" />
        <div className="absolute -end-24 bottom-0 size-96 rounded-full bg-brand-primary/10 blur-3xl" />
        <div className="absolute inset-x-0 top-1/2 h-px bg-brand-primary/[0.06]" />
      </div>

      <div className="mx-auto grid w-full max-w-5xl items-center gap-5 sm:gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="relative mx-auto grid aspect-square w-[min(54vw,21rem)] place-items-center sm:w-[min(42vw,26rem)]">
          <div className="absolute inset-[8%] rounded-full border border-brand-primary/10" />
          <div className="absolute inset-[17%] rounded-full border border-brand-secondary/20 border-dashed" />
          <div className="absolute inset-[28%] rounded-full bg-brand-secondary/10" />
          <div className="relative grid size-24 place-items-center rounded-[1.75rem] bg-white text-brand-primary shadow-[0_1.5rem_3.5rem_var(--brand-primary-shadow-14)] sm:size-36 sm:rounded-[2.5rem]">
            <Compass className="size-11 sm:size-16" strokeWidth={1.5} />
            <span className="absolute -right-2 -top-2 grid size-7 place-items-center rounded-full bg-brand-secondary text-xs font-extrabold text-white shadow-lg sm:size-10">?</span>
          </div>
          <span className="absolute start-[6%] top-[23%] size-2.5 rounded-full bg-brand-secondary" />
          <span className="absolute bottom-[18%] end-[10%] size-3 rounded-full bg-brand-primary/60" />
          <p className="absolute -bottom-4 font-heading text-[clamp(5.75rem,18vw,10.5rem)] font-extrabold leading-none tracking-[-0.09em] text-brand-primary/[0.07]">404</p>
        </div>

        <section className="text-center lg:text-start" aria-labelledby="not-found-title">
          <h1 id="not-found-title" className="font-heading text-3xl font-extrabold leading-[1.15] tracking-tight text-brand-primary sm:text-4xl lg:text-5xl">
            {copy.message}
          </h1>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Link
              to={localizedPath(locale)}
              className="inline-flex items-center gap-2 rounded-md bg-brand-primary px-5 py-3 text-sm font-bold text-white shadow-[0_0.75rem_1.5rem_var(--brand-primary-shadow-18)] transition hover:-translate-y-0.5 hover:bg-brand-secondary"
            >
              <Home className="size-4" />
              {t("navigation.home")}
              <ArrowRight className="size-4 rtl:rotate-180" />
            </Link>
            <Link
              to={localizedPath(locale, "contact-us")}
              className="inline-flex items-center gap-2 rounded-md border border-brand-primary/15 bg-white px-5 py-3 text-sm font-bold text-brand-primary transition hover:-translate-y-0.5 hover:border-brand-secondary hover:bg-brand-secondary/5"
            >
              <Mail className="size-4" />
              {t("navigation.contact")}
            </Link>
          </div>

        </section>
      </div>
    </main>
  );
}
