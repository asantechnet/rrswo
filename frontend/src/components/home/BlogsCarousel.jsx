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
import Button from "../ui/Button";
import { BlogCardSkeleton } from "../blog/BlogLoading";
import { blogPublicMessages } from "../blog/blogPublicMessages";

export default function BlogsCarousel({ locale, items, title, compact = false }) {
  const content = blogPageContent[locale] ?? blogPageContent.en;
  const direction = localeMetadata[locale]?.direction ?? "ltr";
  const previousButtonRef = useRef(null);
  const nextButtonRef = useRef(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [result, setResult] = useState({ loading: true, items: [] });
  const [attempt, setAttempt] = useState(0);
  const m = blogPublicMessages[locale] ?? blogPublicMessages.en;
  useEffect(() => {
    if (items !== undefined) return;
    let active = true;
    queueMicrotask(() => { if (active) setResult({ loading: true, items: [] }); });
    blogRepository.list(locale, { perPage: 6 }).then((data) => { if (active) setResult({ loading: false, items: data.items }); }).catch(() => { if (active) setResult({ loading: false, items: [], error: true }); });
    return () => { active = false; };
  }, [locale, items, attempt]);
  const blogs = items ?? result.items;
  const sectionTitle = title ?? content.title;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updateMotionPreference();
    mediaQuery.addEventListener("change", updateMotionPreference);
    return () => mediaQuery.removeEventListener("change", updateMotionPreference);
  }, []);

  return (
    <section aria-labelledby="home-blogs-title" className={`home-blogs overflow-hidden bg-surface-muted px-5 sm:px-8 ${compact ? "py-8 sm:py-10 lg:py-12" : "mb-[72px] py-12 sm:mb-[88px] sm:py-16 lg:mb-20 lg:py-20"}`} dir={direction}>
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between gap-4">
          <h2 id="home-blogs-title" className={`font-heading font-extrabold leading-[1.2] tracking-tight text-brand-primary ${compact ? "text-h4" : "text-h3"}`}>{sectionTitle}</h2>
          <div className="flex shrink-0 gap-2">
            <IconButton aria-label={content.previous} className="home-blogs__previous grid size-10 place-items-center rounded-full border border-border bg-white text-brand-primary transition hover:border-brand-secondary hover:bg-brand-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:size-11" ref={previousButtonRef} size="none" variant="unstyled"><ArrowLeft aria-hidden="true" className="size-5 rtl:rotate-180" /></IconButton>
            <IconButton aria-label={content.next} className="home-blogs__next grid size-10 place-items-center rounded-full border border-border bg-white text-brand-primary transition hover:border-brand-secondary hover:bg-brand-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:size-11" ref={nextButtonRef} size="none" variant="unstyled"><ArrowRight aria-hidden="true" className="size-5 rtl:rotate-180" /></IconButton>
          </div>
        </div>
        <div className="mt-6 lg:mt-8">
          {items === undefined && result.loading ? <div aria-label={m.loading} aria-busy="true" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3].map((n) => <BlogCardSkeleton className="rounded-lg border border-border bg-white" key={n} />)}</div> : items === undefined && result.error ? <div role="alert"><p>{m.error}</p><Button className="mt-3" onClick={() => setAttempt((n) => n + 1)}>{m.retry}</Button></div> : blogs.length === 0 ? <p className="text-muted">{m.empty}</p> : <Swiper
            dir={direction}
            key={locale}
            a11y={{ containerMessage: content.latest, nextSlideMessage: content.next, prevSlideMessage: content.previous }}
            autoplay={prefersReducedMotion ? false : { delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true }}
            breakpoints={{ 640: { slidesPerView: 2, spaceBetween: 16 }, 1024: { slidesPerView: 3, spaceBetween: compact ? 20 : 24 } }}
            modules={[A11y, Autoplay, Navigation, Pagination]}
            navigation={{ prevEl: ".home-blogs__previous", nextEl: ".home-blogs__next" }}
            onBeforeInit={(swiper) => { swiper.params.navigation.prevEl = previousButtonRef.current; swiper.params.navigation.nextEl = nextButtonRef.current; }}
            pagination={{ clickable: true, dynamicBullets: true }}
            rewind
            slidesPerView={1.12}
            spaceBetween={14}
            watchOverflow={false}
          >
            {blogs.map((blog) => <SwiperSlide className="!h-auto pb-11" key={blog.id}><div className="home-blogs__slide h-full"><BlogCard blog={blog} compact={compact} label={content.readStory} locale={locale} minutesLabel={content.minutes} /></div></SwiperSlide>)}
          </Swiper>}
        </div>
      </div>
    </section>
  );
}
