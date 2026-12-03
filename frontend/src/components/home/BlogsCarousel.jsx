import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { A11y, Autoplay, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import BlogCard from "../blog/BlogCard";
import { localeMetadata } from "../../config/site";
import { blogPageContent } from "../../content/blogsContent";
import { blogRepository } from "../../content/blogRepository";
import IconButton from "../ui/IconButton";

export default function BlogsCarousel({ locale, items, title, compact = false }) {
  const content = blogPageContent[locale] ?? blogPageContent.en;
  const direction = localeMetadata[locale]?.direction ?? "ltr";
  const previousButtonRef = useRef(null);
  const nextButtonRef = useRef(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const blogs = items ?? blogRepository.list();
  const sectionTitle = title ?? content.title;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updateMotionPreference();
    mediaQuery.addEventListener("change", updateMotionPreference);
    return () => mediaQuery.removeEventListener("change", updateMotionPreference);
  }, []);

  return (
    <section aria-labelledby="home-blogs-title" className={`home-blogs overflow-hidden bg-surface-muted px-5 sm:px-8 ${compact ? "py-8 sm:py-10 lg:py-12" : "mb-12 py-12 sm:mb-16 sm:py-16 lg:mb-20 lg:py-20"}`} dir={direction}>
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between gap-4">
          <h2 id="home-blogs-title" className={`font-heading font-extrabold leading-[1.2] tracking-tight text-brand-primary ${compact ? "text-h4" : "text-h3"}`}>{sectionTitle}</h2>
          <div className="flex shrink-0 gap-2">
            <IconButton aria-label={content.previous} className="home-blogs__previous grid size-10 place-items-center rounded-full border border-border bg-white text-brand-primary transition hover:border-brand-secondary hover:bg-brand-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:size-11" ref={previousButtonRef} size="none" variant="unstyled"><ArrowLeft aria-hidden="true" className="size-5 rtl:rotate-180" /></IconButton>
            <IconButton aria-label={content.next} className="home-blogs__next grid size-10 place-items-center rounded-full border border-border bg-white text-brand-primary transition hover:border-brand-secondary hover:bg-brand-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:size-11" ref={nextButtonRef} size="none" variant="unstyled"><ArrowRight aria-hidden="true" className="size-5 rtl:rotate-180" /></IconButton>
          </div>
        </div>
        <div className="mt-6 lg:mt-8">
          <Swiper
            dir={direction}
            key={locale}
            a11y={{ containerMessage: content.latest, nextSlideMessage: content.next, prevSlideMessage: content.previous }}
            autoplay={prefersReducedMotion ? false : { delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true }}
            breakpoints={{ 640: { slidesPerView: 2, spaceBetween: 16 }, 1024: { slidesPerView: 3, spaceBetween: compact ? 20 : 24 } }}
            modules={[A11y, Autoplay, Navigation, Pagination]}
            navigation
            onBeforeInit={(swiper) => { swiper.params.navigation.prevEl = previousButtonRef.current; swiper.params.navigation.nextEl = nextButtonRef.current; }}
            pagination={{ clickable: true, dynamicBullets: true }}
            rewind
            slidesPerView={1.12}
            spaceBetween={14}
            watchOverflow={false}
          >
            {blogs.map((blog) => <SwiperSlide className="!h-auto pb-11" key={blog.id}><div className="home-blogs__slide h-full"><BlogCard blog={blog} compact={compact} label={content.readStory} locale={locale} minutesLabel={content.minutes} /></div></SwiperSlide>)}
          </Swiper>
        </div>
      </div>
    </section>
  );
}
