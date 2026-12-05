import { CheckCircle2, UsersRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { assetUrl } from "../../config/site";
import Skeleton from "../ui/Skeleton";
import useAboutContent from "../../content/useAboutContent";

export default function AboutSection({ locale }) {
  const { t } = useTranslation();
  const benefits = t("aboutSection.benefits", { returnObjects: true });
  const { status, data } = useAboutContent();
  const saved = data?.translations?.[locale]?.home;
  const missingTranslation = Boolean(data?.translations) && !saved;
  const paragraph = saved?.paragraph ?? (missingTranslation ? "" : t("aboutSection.paragraph"));
  const image = data?.images?.home ?? assetUrl("media/about-section.jpg");
  const notice = locale === "fa" ? "محتوای این زبان در دسترس نیست." : locale === "ps" ? "د دې ژبې منځپانګه نشته." : "Content is unavailable in this language.";
  const errorNotice = locale === "fa" ? "نمایش محتوای ذخیره‌شده ممکن نشد؛ محتوای پیش‌فرض نشان داده می‌شود." : locale === "ps" ? "خوندي منځپانګه پورته نه شوه؛ اصلي منځپانګه ښودل کېږي." : "Saved content could not be loaded; showing the original content.";

  return (
    <section id="about" aria-labelledby="about-title" className="bg-white px-5 py-18 sm:px-8 sm:py-24 lg:py-30">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
        <div className="max-w-xl">
          {status === "error" && <p role="alert" className="mb-3 text-sm text-muted">{errorNotice}</p>}
          {missingTranslation && <p role="status" className="mb-3 text-sm text-muted">{notice}</p>}
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-brand-secondary">
            <UsersRound aria-hidden="true" className="size-5" strokeWidth={2} />
            {t("aboutSection.eyebrow")}
          </p>
          <h2
            id="about-title"
            className="mt-4 font-heading text-h2 font-extrabold leading-[1.2] tracking-tight text-brand-primary"
          >
            {status === "loading" ? <Skeleton className="h-10 w-3/4" /> : saved?.title ?? (missingTranslation ? "" : t("aboutSection.title"))}
          </h2>
          <div className="mt-6 space-y-4 text-base leading-8 text-muted sm:text-lg">
            {status === "loading" ? <div className="space-y-3" aria-hidden="true"><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-full" /></div> : <p className="whitespace-pre-line text-justify">{paragraph}</p>}
          </div>
          <ul className="mt-8 grid gap-3 border-t border-border pt-7 sm:grid-cols-2" role="list">
            {(status === "loading" ? ["", "", "", ""] : saved?.benefits ?? (missingTranslation ? [] : benefits)).map((benefit, index) => (
              <li key={index} className="flex items-center gap-2.5 text-sm font-semibold text-ink sm:text-base">
                {status === "loading" ? <Skeleton className="size-5 shrink-0 rounded-full" /> : <CheckCircle2 className="size-5 shrink-0 text-brand-secondary" aria-hidden="true" />}
                <span>{status === "loading" ? <Skeleton className="h-5 w-24" /> : benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <div className="absolute -bottom-4 -end-4 -z-10 h-2/3 w-2/3 rounded-bl-4xl bg-brand-secondary/15 sm:-bottom-6 sm:-end-6" />
          {status === "loading" ? <Skeleton className="aspect-[1.45] w-full [border-radius:1.5rem_5rem_1.5rem_5rem] sm:aspect-[1.25] lg:aspect-[1.2]" /> : <img
            src={image}
            alt={t("aboutSection.imageAlt")}
            className="aspect-[1.45] w-full object-cover shadow-[0_1.5rem_3.5rem_var(--brand-primary-shadow-14)] [border-radius:1.5rem_5rem_1.5rem_5rem] sm:aspect-[1.25] lg:aspect-[1.2]"
          />}
        </div>
      </div>
    </section>
  );
}
