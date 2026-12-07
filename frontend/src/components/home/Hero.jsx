import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { assetUrl } from "../../config/site";
import { getHomeHero } from "../../content/homeHeroApi";
import { heroMessages } from "../../content/homeHeroMessages";
import { localizedPath } from "../../lib/localizedPath";
import Skeleton from "../ui/Skeleton";

function HeroLoading({ label }) {
  return <div role="status" className="mx-auto flex w-full max-w-5xl flex-col items-center text-center">
    <span className="sr-only">{label}</span>
    <Skeleton className="mb-5 h-5 w-64 max-w-full sm:h-6 sm:w-80" />
    <div className="flex w-full max-w-[750px] flex-col items-center gap-2 sm:gap-3">
      <Skeleton className="h-9 w-full max-w-[650px] sm:h-12 md:h-14" />
      <Skeleton className="h-9 w-4/5 max-w-[520px] sm:h-12 md:h-14" />
    </div>
    <div className="mt-6 flex w-full max-w-2xl flex-col items-center gap-2">
      <Skeleton className="h-6 w-full" />
      <Skeleton className="h-6 w-full" />
      <Skeleton className="h-6 w-3/4" />
    </div>
    <div className="mt-10 flex flex-row items-center justify-center gap-2 sm:gap-4">
      <Skeleton className="h-11 w-36 sm:w-40" />
      <Skeleton className="h-11 w-36 sm:w-40" />
    </div>
  </div>;
}

export default function Hero({ locale }) {
  const { t } = useTranslation();
  const m = heroMessages[locale] ?? heroMessages.en;
  const [state, setState] = useState({ status: "loading", data: null });
  const [imageFailed, setImageFailed] = useState(false);
  const load = useCallback(() => {
    setState({ status: "loading", data: null });
    setImageFailed(false);
    return getHomeHero().then((data) => setState({ status: "ready", data })).catch(() => setState({ status: "error", data: null }));
  }, []);
  useEffect(() => {
    let active = true;
    getHomeHero().then((data) => { if (active) setState({ status: "ready", data }); }).catch(() => { if (active) setState({ status: "error", data: null }); });
    return () => { active = false; };
  }, []);
  const content = state.data?.translations?.[locale];
  const complete = content && [content.subtitle, content.title, content.description].every((value) => typeof value === "string" && value.trim());
  const image = state.data?.initial_image ? assetUrl("media/hero-bg.jpg") : state.data?.image;
  return (
    <section
      aria-labelledby={state.status === "ready" && complete ? "hero-title" : undefined}
      aria-busy={state.status === "loading"}
      className="relative isolate flex min-h-[42rem] items-center justify-center overflow-hidden bg-brand-primary px-5 pb-28 pt-40 sm:px-8 sm:pt-44 md:min-h-[46rem] md:pt-48"
    >
      {state.status === "loading" ? <HeroLoading label={m.loading} /> : state.status === "error" ? <div role="alert" className="text-center text-white"><p>{m.publicError}</p><button type="button" onClick={() => void load()} className="mt-4 rounded-md border border-white px-5 py-3 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{m.retry}</button></div> : !complete ? <p role="status" className="text-center text-white">{m.missingTranslation}</p> : <>
        {image && !imageFailed && <img src={image} onError={() => setImageFailed(true)} alt="" aria-hidden="true" className="absolute inset-0 -z-20 size-full object-cover object-center" />}
        <div className="brand-hero-overlay absolute inset-0 -z-10" />
        <div className="mx-auto flex max-w-5xl flex-col items-center text-center text-white">
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.16em] text-white/90 sm:text-base">{content.subtitle}</p>
          <h1 id="hero-title" className="max-w-[750px] font-heading text-3xl font-extrabold leading-[1.16] tracking-tight text-white sm:text-4xl md:text-5xl">{content.title}</h1>
          <p className="mt-6 max-w-2xl text-base leading-6 text-white/90 sm:text-lg sm:leading-8">{content.description}</p>
          <div className="mt-10 flex flex-row items-center justify-center gap-2 sm:gap-4">
            <Link to={`${localizedPath(locale)}#services`} className="cursor-pointer rounded-md bg-brand-secondary px-3 py-3 sm:px-6 text-sm font-bold text-white shadow-lg shadow-brand-primary/25 transition hover:bg-white hover:text-brand-primary focus-visible:outline-white sm:px-7">{t("hero.primaryAction")}</Link>
            <Link to={localizedPath(locale, "contact-us")} className="cursor-pointer rounded-md border border-white/80 px-3 py-3 sm:px-6 text-sm font-bold text-white transition hover:border-white hover:bg-white hover:text-brand-primary focus-visible:outline-white sm:px-7">{t("hero.secondaryAction")}</Link>
          </div>
          {(!image || imageFailed) && <p role="status" className="mt-5 text-sm text-white">{m.missingImage}</p>}
        </div>
      </>}
    </section>
  );
}
