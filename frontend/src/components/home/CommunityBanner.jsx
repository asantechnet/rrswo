import { assetUrl, localeMetadata } from "../../config/site";
import Skeleton from "../ui/Skeleton";
import useSectionSettings from "../../content/useSectionSettings";
import { homeBannerContent } from "../../content/homeBannerContent";

export default function CommunityBanner({ locale, banner = homeBannerContent }) {
  const { status, data } = useSectionSettings("banner");
  const content = { ...(banner.content[locale] ?? banner.content.en), ...(data?.translations?.[locale] ?? {}) };
  const direction = localeMetadata[locale]?.direction ?? "ltr";

  if (status === "loading") return <section aria-busy="true" aria-label={{ en: "Loading", fa: "در حال بارگذاری", ps: "پورته کېږي" }[locale] ?? "Loading"} className="bg-white px-5 py-12 sm:px-8 sm:py-16 lg:py-20"><Skeleton className="mx-auto h-80 w-full max-w-7xl rounded-3xl" /></section>;

  return (
    <section aria-labelledby={`banner-${banner.id}-title`} className="bg-white px-5 py-12 sm:px-8 sm:py-16 lg:py-20" dir={direction}>
      <div className="mx-auto grid max-w-7xl overflow-hidden rounded-3xl bg-brand-secondary/12 ring-1 ring-brand-secondary/15 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="flex items-center px-6 py-9 sm:px-10 sm:py-12 lg:px-14 lg:py-16">
          <div className="max-w-xl">
            <h2 id={`banner-${banner.id}-title`} className="font-heading text-h3 font-extrabold leading-[1.25] tracking-tight text-brand-primary">
              {content.title}
            </h2>
            <p className="mt-4 text-base leading-8 text-muted sm:text-lg">
              {content.description}
            </p>
          </div>
        </div>

        <div className="min-h-48 sm:min-h-64 lg:min-h-full">
          <img
            src={data?.image ?? assetUrl(banner.image)}
            alt={data?.image ? content.title : content.imageAlt}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
