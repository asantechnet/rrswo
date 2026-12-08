import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { A11y, Autoplay, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import ActivityCard from "../activities/ActivityCard";
import { ActivityCardSkeleton } from "../activities/ActivityLoading";
import { localeMetadata } from "../../config/site";
import { activityPageContent } from "../../content/activitiesContent";
import { homeActivitiesContent } from "../../content/homeActivitiesContent";
import { listPublicPrograms, mapProgram } from "../../content/programApi";
import IconButton from "../ui/IconButton";
import Button from "../ui/Button";

const messages = {
  en: { loading: "Loading programs", empty: "There are no programs available in this language.", error: "Programs could not be loaded.", retry: "Try again" },
  fa: { loading: "در حال بارگذاری برنامه‌ها", empty: "در حال حاضر برنامه‌ای به این زبان موجود نیست.", error: "بارگذاری برنامه‌ها ممکن نشد.", retry: "تلاش دوباره" },
  ps: { loading: "پروګرامونه باریږي", empty: "اوس مهال په دې ژبه پروګرام نشته.", error: "پروګرامونه بار نه شول.", retry: "بیا هڅه وکړئ" },
};

export default function ActivitiesCarousel({ locale }) {
  const content = homeActivitiesContent[locale] ?? homeActivitiesContent.en;
  const activityPage = activityPageContent[locale] ?? activityPageContent.en;
  const direction = localeMetadata[locale]?.direction ?? "ltr";
  const previousButtonRef = useRef(null);
  const nextButtonRef = useRef(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [result, setResult] = useState({ loading: true, items: [] });
  const [attempt, setAttempt] = useState(0);
  const m = messages[locale] ?? messages.en;

  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) setResult({ loading: true, items: [] }); });
    listPublicPrograms({ locale, per_page: 6 }).then((data) => {
      if (active) setResult({ loading: false, items: data.data.map((program) => mapProgram(program, locale)) });
    }).catch(() => {
      if (active) setResult({ loading: false, items: [], error: true });
    });
    return () => { active = false; };
  }, [attempt, locale]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setPrefersReducedMotion(mediaQuery.matches);

    updateMotionPreference();
    mediaQuery.addEventListener("change", updateMotionPreference);

    return () => mediaQuery.removeEventListener("change", updateMotionPreference);
  }, []);

  return (
    <section aria-labelledby="home-activities-title" className="home-activities overflow-hidden bg-surface-muted px-5 py-12 sm:px-8 sm:py-16 lg:py-20" dir={direction}>
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between gap-4">
            <h2 id="home-activities-title" className="font-heading text-h3 font-extrabold leading-[1.2] tracking-tight text-brand-primary">{content.title}</h2>
            <div className="flex shrink-0 gap-2">
              <IconButton aria-label={content.previous} className="home-activities__previous grid size-10 place-items-center rounded-full border border-border bg-white text-brand-primary transition hover:border-brand-secondary hover:bg-brand-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:size-11" ref={previousButtonRef} size="none" variant="unstyled"><ArrowLeft aria-hidden="true" className="size-5 rtl:rotate-180" /></IconButton>
              <IconButton aria-label={content.next} className="home-activities__next grid size-10 place-items-center rounded-full border border-border bg-white text-brand-primary transition hover:border-brand-secondary hover:bg-brand-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:size-11" ref={nextButtonRef} size="none" variant="unstyled"><ArrowRight aria-hidden="true" className="size-5 rtl:rotate-180" /></IconButton>
            </div>
        </div>

        <div className="mt-6 lg:mt-8">
          {result.loading ? <div aria-busy="true" aria-label={m.loading} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <ActivityCardSkeleton key={item} />)}</div> : result.error ? <div role="alert"><p>{m.error}</p><Button className="mt-3" onClick={() => setAttempt((current) => current + 1)}>{m.retry}</Button></div> : result.items.length === 0 ? <p className="text-muted">{m.empty}</p> : <Swiper
          dir={direction}
          key={locale}
          a11y={{
            containerMessage: content.carouselLabel,
            nextSlideMessage: content.next,
            prevSlideMessage: content.previous,
          }}
          breakpoints={{
            640: { slidesPerView: 2, spaceBetween: 14 },
            1024: { slidesPerView: 3, spaceBetween: 16 },
          }}
          autoplay={prefersReducedMotion ? false : { delay: 3000, disableOnInteraction: false, pauseOnMouseEnter: true }}
          modules={[A11y, Autoplay, Navigation, Pagination]}
          navigation={{ prevEl: ".home-activities__previous", nextEl: ".home-activities__next" }}
          onBeforeInit={(swiper) => {
            swiper.params.navigation.prevEl = previousButtonRef.current;
            swiper.params.navigation.nextEl = nextButtonRef.current;
          }}
          pagination={{ clickable: true, dynamicBullets: true }}
          rewind
          slidesPerView={1.25}
          spaceBetween={6}
          watchOverflow
        >
          {result.items.map((activity) => (
            <SwiperSlide className="!h-auto pb-11" key={activity.id}>
              <ActivityCard activity={activity} label={activityPage.readMore} locale={locale} variant="carousel" />
            </SwiperSlide>
          ))}
        </Swiper>}
        </div>
      </div>
    </section>
  );
}
