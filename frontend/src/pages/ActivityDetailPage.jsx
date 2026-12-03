import { CalendarDays, MapPin, Search, Tag } from "lucide-react";
import { Link } from "react-router-dom";
import { activities, activityClosingContent, activityPageContent, formatActivityDate } from "../content/activitiesContent";
import { assetUrl } from "../config/site";
import { localizedPath } from "../lib/localizedPath";

export default function ActivityDetailPage({ activity, locale }) {
  const page = activityPageContent[locale] ?? activityPageContent.en;
  const content = activity.content[locale] ?? activity.content.en;
  const related = activities.filter((item) => item.id !== activity.id).slice(0, 3);
  const closing = (activityClosingContent[locale] ?? activityClosingContent.en)[activity.categoryKey];

  return (
    <main className="bg-white px-5 pb-24 pt-12 sm:px-8 sm:pt-16 md:pb-[5.25rem] lg:pb-22 lg:pt-20">
      <div className="mx-auto max-w-7xl">
        <div>
          <img alt="" className="aspect-[16/8] w-full rounded-lg object-cover sm:aspect-[16/7]" src={assetUrl(activity.image)} />
          <dl className="mt-4 flex flex-wrap items-center gap-2.5 text-xs font-bold text-brand-primary sm:text-sm">
            <div className="inline-flex items-center gap-1.5 rounded-md bg-brand-secondary/12 px-3 py-2"><dt className="sr-only">{page.category}</dt><Tag aria-hidden="true" className="size-4 text-brand-secondary" /><dd>{content.category}</dd></div>
            <div className="inline-flex items-center gap-1.5 rounded-md bg-brand-primary/8 px-3 py-2"><dt className="sr-only">{page.date}</dt><CalendarDays aria-hidden="true" className="size-4 text-brand-secondary" /><dd>{formatActivityDate(activity.date, locale)}</dd></div>
            <div className="inline-flex items-center gap-1.5 rounded-md bg-brand-secondary/12 px-3 py-2"><dt className="sr-only">{page.location}</dt><MapPin aria-hidden="true" className="size-4 text-brand-secondary" /><dd>{content.location}</dd></div>
          </dl>
        </div>
        <div className="mt-10 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
          <article>
            <h2 className="font-heading text-h2 font-extrabold leading-[1.18] tracking-tight text-brand-primary">{content.title}</h2>
            <p className="mt-6 text-justify text-body-lg leading-8 text-muted">{content.summary}</p>
            <div className="mt-8 space-y-5 text-justify text-base leading-8 text-ink sm:text-lg">
              {content.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              <p>{closing}</p>
            </div>
          </article>

          <aside className="space-y-8 lg:sticky lg:top-28">
            <form className="rounded-lg border border-border bg-white p-4 shadow-card" onSubmit={(event) => event.preventDefault()}>
              <label className="sr-only" htmlFor="activity-search">{page.search}</label>
              <div className="relative"><Search aria-hidden="true" className="absolute start-3 top-1/2 size-5 -translate-y-1/2 text-muted" /><input className="w-full rounded-md border border-border bg-white py-3 pe-3 ps-10 text-base text-ink outline-none transition-[box-shadow,border-color] duration-200 placeholder:text-muted hover:border-transparent hover:ring-2 hover:ring-brand-secondary/15 focus:border-transparent focus:ring-2 focus:ring-brand-secondary/20" id="activity-search" placeholder={page.searchPlaceholder} type="search" /></div>
            </form>
            <section className="overflow-hidden rounded-lg border border-border bg-white shadow-card">
              <h3 className="border-b border-border px-5 py-4 font-heading text-base font-bold text-ink sm:px-6">{page.related}</h3>
              <div className="divide-y divide-border">
                {related.map((item) => {
                  const relatedContent = item.content[locale] ?? item.content.en;
                  return <Link className="group flex gap-3 px-5 py-4 transition-colors hover:bg-surface-muted sm:px-6" key={item.id} to={localizedPath(locale, `activities/${item.id}`)}>
                    <img alt="" className="size-16 shrink-0 rounded-md object-cover" src={assetUrl(item.image)} />
                    <span className="min-w-0"><span className="block text-xs font-semibold text-muted">{formatActivityDate(item.date, locale)}</span><span className="mt-1 line-clamp-2 text-sm font-bold leading-6 text-ink transition-colors group-hover:text-brand-primary">{relatedContent.title}</span></span>
                  </Link>;
                })}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
