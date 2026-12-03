import { useTranslation } from "react-i18next";
import { assetUrl } from "../../config/site";
import { Link } from "react-router-dom";
import { localizedPath } from "../../lib/localizedPath";

export default function Hero({ locale }) {
  const { t } = useTranslation();

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[42rem] items-center justify-center overflow-hidden bg-brand-primary px-5 pb-28 pt-40 sm:px-8 sm:pt-44 md:min-h-[46rem] md:pt-48"
    >
      <img
        src={assetUrl("media/hero-bg.jpg")}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 -z-20 size-full object-cover object-center"
      />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(14_35_102_/_0.60)_0%,rgb(14_35_102_/_0.84)_100%)]" />

      <div className="mx-auto flex max-w-5xl flex-col items-center text-center text-white">
        <p className="mb-5 text-sm font-bold uppercase tracking-[0.16em] text-white/90 sm:text-base">
          {t("hero.eyebrow")}
        </p>
        <h1
          id="hero-title"
          className="max-w-[750px] font-heading text-3xl font-extrabold leading-[1.16] tracking-tight text-white sm:text-4xl md:text-5xl"
        >
          {t("hero.title")}
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-white/90 sm:text-lg">
          {t("hero.description")}
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            to={localizedPath(locale, "services")}
            className="cursor-pointer rounded-md bg-brand-secondary px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-primary/25 transition hover:bg-white hover:text-brand-primary focus-visible:outline-white sm:px-7"
          >
            {t("hero.primaryAction")}
          </Link>
          <Link
            to={localizedPath(locale, "contact-us")}
            className="cursor-pointer rounded-md border border-white/80 px-6 py-3 text-sm font-bold text-white transition hover:border-white hover:bg-white hover:text-brand-primary focus-visible:outline-white sm:px-7"
          >
            {t("hero.secondaryAction")}
          </Link>
        </div>
      </div>
    </section>
  );
}
