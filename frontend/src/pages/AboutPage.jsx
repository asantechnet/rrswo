import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { aboutPageContent } from "../content/aboutPageContent";
import { assetUrl } from "../config/site";
import useAboutContent from "../content/useAboutContent";
import Skeleton from "../components/ui/Skeleton";

function AboutRow({ id, image, imageAlt, title, paragraph, imageFirst = false, headingLevel = "h2", loading = false }) {
  const Heading = headingLevel;

  return (
    <section id={id} className="scroll-mt-[4.75rem] lg:scroll-mt-[5.5rem] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div
          className={`flex items-center justify-center lg:col-span-6 ${
            imageFirst ? "order-1" : "order-1 lg:order-2"
          }`}
        >
          {loading ? <Skeleton className="h-64 w-full max-w-lg rounded-xl sm:h-96 lg:h-[400px] lg:max-w-none" /> : <img
            src={image}
            alt={imageAlt}
            className="h-64 w-full max-w-lg rounded-xl object-cover shadow-card sm:h-96 lg:h-[400px] lg:max-w-none"
          />}
        </div>
        <div
          className={`space-y-4 text-center lg:col-span-6 lg:space-y-6 lg:text-start ${
            imageFirst ? "order-2" : "order-2 lg:order-1"
          }`}
        >
          <Heading className="font-heading text-2xl font-extrabold leading-tight tracking-tight text-brand-primary sm:text-3xl lg:text-4xl">
            {loading ? <Skeleton className="mx-auto h-9 w-4/5 lg:mx-0" /> : title}
          </Heading>
          <div className="space-y-4 text-justify text-base leading-8 text-muted sm:text-lg">
            {loading ? <div className="space-y-3" aria-hidden="true"><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-full" /></div> : <p className="whitespace-pre-line">{paragraph}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function AboutPage({ locale }) {
  const content = aboutPageContent[locale];
  const { status, data } = useAboutContent();
  const { hash, key } = useLocation();

  useEffect(() => {
    if (hash === "#our-mission" || hash === "#our-vision") {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    }
  }, [hash, key, status, locale]);
  const saved = data?.translations?.[locale];
  const row = (section) => data?.translations && !saved?.[section]
    ? { ...content[section], title: "", paragraph: "" }
    : { ...content[section], ...saved?.[section] };
  const notice = locale === "fa" ? "محتوای این زبان در دسترس نیست." : locale === "ps" ? "د دې ژبې منځپانګه نشته." : "Content is unavailable in this language.";
  const errorNotice = locale === "fa" ? "نمایش محتوای ذخیره‌شده ممکن نشد؛ محتوای پیش‌فرض نشان داده می‌شود." : locale === "ps" ? "خوندي منځپانګه پورته نه شوه؛ اصلي منځپانګه ښودل کېږي." : "Saved content could not be loaded; showing the original content.";

  return (
    <main className="bg-white pb-20 pt-4 sm:pb-24 lg:pb-28 lg:pt-10 xl:pb-16">
      {status === "error" && <p role="alert" className="mx-auto max-w-7xl px-5 text-sm text-muted">{errorNotice}</p>}
      {data?.translations && !saved && <p role="status" className="mx-auto max-w-7xl px-5 text-sm text-muted">{notice}</p>}
      {status === "loading" ? <div role="status" aria-busy="true"><span className="sr-only">Loading</span><AboutRow id="our-mission" loading /><AboutRow id="our-vision" loading imageFirst /></div> : <>
        <AboutRow id="our-mission" image={data?.images?.overview ?? assetUrl("media/about-us-1.jpg")} {...row("overview")} />
        <AboutRow id="our-vision" image={data?.images?.approach ?? assetUrl("media/about-us-2.png")} imageFirst {...row("approach")} />
      </>}
    </main>
  );
}
