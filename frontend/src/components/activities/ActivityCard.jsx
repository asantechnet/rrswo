import { CalendarDays, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { assetUrl } from "../../config/site";
import { formatActivityDate } from "../../content/activitiesContent";
import { localizedPath } from "../../lib/localizedPath";

export default function ActivityCard({
  activity,
  locale,
  label,
  variant = "default",
}) {
  const content = activity.content[locale] ?? activity.content.en;
  const isCarouselCard = variant === "carousel";

  return (
    <article
      className={`group h-full overflow-hidden rounded-lg border border-border bg-white ${isCarouselCard ? "home-activities__card transition-colors duration-300 hover:border-brand-secondary/45" : "shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-secondary/45 hover:shadow-[0_1.25rem_3rem_var(--brand-primary-shadow-16)]"}`}
    >
      <Link
        aria-label={`${label}: ${content.title}`}
        className="block h-full"
        to={localizedPath(locale, `activities/${activity.id}`)}
      >
        <div
          className={`relative overflow-hidden bg-brand-primary/10 ${isCarouselCard ? "home-activities__image" : "aspect-[1.4]"}`}
        >
          <img
            alt=""
            className="size-full object-cover transition duration-500 group-hover:scale-110"
            src={assetUrl(activity.image)}
          />
          <span className="absolute start-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-brand-primary shadow-sm backdrop-blur-sm">
            {content.category}
          </span>
          <div className="absolute inset-x-0 bottom-0 h-1.5 origin-left scale-x-0 bg-brand-secondary transition-transform duration-300 group-hover:scale-x-100 rtl:origin-right" />
        </div>
        <div
          className={`flex flex-col ${isCarouselCard ? "home-activities__card-content" : "p-5 sm:p-6"}`}
        >
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-muted">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays
                aria-hidden="true"
                className="size-4 text-brand-secondary"
              />
              {formatActivityDate(activity.date, locale)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin
                aria-hidden="true"
                className="size-4 text-brand-secondary"
              />
              {content.location}
            </span>
          </div>
          <h2
            className={`mt-5 line-clamp-2 font-heading text-h4 font-bold leading-snug text-ink transition-colors group-hover:text-brand-primary ${isCarouselCard ? "home-activities__card-title" : ""}`}
          >
            {content.title}
          </h2>
          <p
            className={`mt-3 text-base leading-7 text-muted ${isCarouselCard ? "home-activities__card-summary line-clamp-2" : "line-clamp-3"}`}
          >
            {content.summary}
          </p>
          <span
            className={`inline-flex text-sm font-bold text-brand-primary transition-colors group-hover:text-brand-secondary ${isCarouselCard ? "home-activities__card-link" : "mt-5"}`}
          >
            {label}
          </span>
        </div>
      </Link>
    </article>
  );
}
