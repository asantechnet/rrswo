import { MessageCircleHeart, Quote, Star } from "lucide-react";
import Skeleton from "../ui/Skeleton";
import useSectionSettings from "../../content/useSectionSettings";
import { testimonialContent } from "../../content/testimonialContent";

export default function Testimonial({ locale }) {
  const { status, data } = useSectionSettings("testimonial");
  const content = { ...(testimonialContent[locale] ?? testimonialContent.en), ...(data?.translations?.[locale] ?? {}) };
  if (status === "loading") return <section aria-busy="true" aria-label={{ en: "Loading", fa: "در حال بارگذاری", ps: "پورته کېږي" }[locale] ?? "Loading"} className="px-5 py-18 sm:px-8 sm:py-24 lg:py-30"><div className="mx-auto max-w-7xl space-y-8"><Skeleton className="mx-auto h-14 w-64 max-w-full" /><Skeleton className="h-64 w-full rounded-3xl" /></div></section>;

  return (
    <section aria-labelledby="testimonial-title" className="relative isolate overflow-hidden px-5 py-18 sm:px-8 sm:py-24 lg:py-30">
      <div aria-hidden="true" className="absolute -end-24 top-0 -z-10 size-80 rounded-full bg-brand-secondary/20 blur-[5.625rem]" />
      <div aria-hidden="true" className="absolute -start-24 bottom-12 -z-10 size-80 rounded-full bg-brand-primary/15 blur-[5.625rem]" />

      <div className="relative mx-auto max-w-7xl space-y-8 lg:space-y-11">
        <div className="space-y-2 text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-brand-secondary"><MessageCircleHeart aria-hidden="true" className="size-5" strokeWidth={2} />{content.eyebrow}</p>
          <h2 id="testimonial-title" className="font-heading text-h2 font-extrabold leading-tight text-ink">
            {content.titleStart} <span className="text-brand-primary">{content.titleAccent}</span>
          </h2>
        </div>

        <figure className="relative">
          <Quote aria-hidden="true" className="absolute -top-6 start-5 z-10 size-10 fill-[#d98935]/25 text-[#d98935] sm:start-8 md:-top-10 md:size-16 lg:start-14 xl:-top-14 xl:size-24" strokeWidth={1.25} />
          <blockquote className="relative z-0 space-y-6 rounded-tl-[1.5rem] rounded-br-[1.5rem] border-4 border-brand-secondary bg-white/80 p-[22px] shadow-card backdrop-blur-sm sm:p-7 lg:space-y-7 lg:rounded-tl-[4rem] lg:rounded-br-[4rem] lg:p-10">
            <p className="text-start text-base leading-8 text-ink sm:text-lg md:text-xl md:leading-9 lg:text-center">“{content.quote}”</p>
            <footer className="flex items-center justify-between gap-5">
              <div className="border-s-4 border-brand-secondary ps-3 text-start">
                <cite className="block text-base font-bold not-italic text-ink sm:text-lg">{content.name}</cite>
                <p className="mt-0.5 text-sm text-muted sm:text-base">{content.role}</p>
              </div>
              <div aria-label={content.ratingLabel} className="flex shrink-0 gap-0.5 text-[#d98935]" role="img">
                {Array.from({ length: 5 }, (_, index) => <Star aria-hidden="true" className="size-4 fill-current sm:size-5" key={index} />)}
              </div>
            </footer>
          </blockquote>
        </figure>
      </div>
    </section>
  );
}
