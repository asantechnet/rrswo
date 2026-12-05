import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { A11y, Autoplay, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import ActivityCard from "../activities/ActivityCard";
import { localeMetadata } from "../../config/site";
import { activities, activityPageContent } from "../../content/activitiesContent";
import { homeActivitiesContent } from "../../content/homeActivitiesContent";
import IconButton from "../ui/IconButton";

export default function ActivitiesCarousel({ locale }) {
  const content = homeActivitiesContent[locale] ?? homeActivitiesContent.en;
  const activityPage = activityPageContent[locale] ?? activityPageContent.en;
  const direction = localeMetadata[locale]?.direction ?? "ltr";
  const previousButtonRef = useRef(null);
  const nextButtonRef = useRef(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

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
          <Swiper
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
          {activities.map((activity) => (
            <SwiperSlide className="!h-auto pb-11" key={activity.id}>
              <ActivityCard activity={activity} label={activityPage.readMore} locale={locale} variant="carousel" />
            </SwiperSlide>
          ))}
        </Swiper>
        </div>
      </div>
    </section>
  );
}
