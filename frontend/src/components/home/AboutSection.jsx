import { CheckCircle2, UsersRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { assetUrl } from "../../config/site";

export default function AboutSection() {
  const { t } = useTranslation();
  const benefits = t("aboutSection.benefits", { returnObjects: true });

  return (
    <section id="about" aria-labelledby="about-title" className="bg-white px-5 py-18 sm:px-8 sm:py-24 lg:py-30">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
        <div className="max-w-xl">
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-brand-secondary">
            <UsersRound aria-hidden="true" className="size-5" strokeWidth={2} />
            {t("aboutSection.eyebrow")}
          </p>
          <h2
            id="about-title"
            className="mt-4 font-heading text-h2 font-extrabold leading-[1.2] tracking-tight text-brand-primary"
          >
            {t("aboutSection.title")}
          </h2>
          <div className="mt-6 space-y-4 text-base leading-8 text-muted sm:text-lg">
            <p>{t("aboutSection.paragraphOne")}</p>
            <p>{t("aboutSection.paragraphTwo")}</p>
          </div>
          <ul className="mt-8 grid gap-3 border-t border-border pt-7 sm:grid-cols-2" role="list">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-center gap-2.5 text-sm font-semibold text-ink sm:text-base">
                <CheckCircle2 className="size-5 shrink-0 text-brand-secondary" aria-hidden="true" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <div className="absolute -bottom-4 -end-4 -z-10 h-2/3 w-2/3 rounded-bl-4xl bg-brand-secondary/15 sm:-bottom-6 sm:-end-6" />
          <img
            src={assetUrl("media/about-section.jpg")}
            alt={t("aboutSection.imageAlt")}
            className="aspect-[1.45] w-full object-cover shadow-[0_1.5rem_3.5rem_rgb(14_35_102_/_0.14)] [border-radius:1.5rem_5rem_1.5rem_5rem] sm:aspect-[1.25] lg:aspect-[1.2]"
          />
        </div>
      </div>
    </section>
  );
}
