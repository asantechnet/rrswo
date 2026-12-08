import { CalendarDays, MapPin, Search, Tag } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ActivityDetailSkeleton } from "../components/activities/ActivityLoading";
import BlogBody from "../components/blog/BlogBody";
import Breadcrumb from "../components/layout/Breadcrumb";
import Button from "../components/ui/Button";
import { activityPageContent, formatActivityDate } from "../content/activitiesContent";
import { getPublicProgram, listPublicPrograms, mapProgram } from "../content/programApi";
import { localizedPath } from "../lib/localizedPath";

const messages = {
  en: { loading: "Loading program", error: "The program could not be loaded.", missing: "This program is unavailable in this language or no longer exists.", retry: "Try again" },
  fa: { loading: "در حال بارگذاری برنامه", error: "بارگذاری برنامه ممکن نشد.", missing: "این برنامه به این زبان موجود نیست یا دیگر وجود ندارد.", retry: "تلاش دوباره" },
  ps: { loading: "پروګرام باریږي", error: "پروګرام بار نه شو.", missing: "دا پروګرام په دې ژبه نشته یا نور شتون نه لري.", retry: "بیا هڅه وکړئ" },
};

export default function ActivityDetailPage({ slug, locale, page: routePage }) {
  const page = activityPageContent[locale] ?? activityPageContent.en;
  const m = messages[locale] ?? messages.en;
  const [state, setState] = useState({ loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getPublicProgram(slug, locale).then(async (program) => {
      const related = await listPublicPrograms({ locale, exclude: program.id, per_page: 3 })
        .then((result) => result.data.map((item) => mapProgram(item, locale)))
        .catch(() => null);
      if (active) setState({ program: mapProgram(program, locale), related });
    }).catch((error) => {
      if (active) setState({ error: error.response?.status === 404 ? "missing" : "error" });
    });
    return () => { active = false; };
  }, [attempt, locale, slug]);

  if (state.loading) return <><Breadcrumb locale={locale} page={routePage} /><ActivityDetailSkeleton label={m.loading} /></>;
  if (state.error) return <><Breadcrumb locale={locale} page={routePage} /><main className="bg-white px-5 py-24 text-center" role={state.error === "error" ? "alert" : "status"}><p>{m[state.error]}</p>{state.error === "error" && <Button className="mt-4" onClick={() => setAttempt((current) => current + 1)}>{m.retry}</Button>}</main></>;

  const { program, related } = state;
  const content = program.content[locale];

  return <>
    <Breadcrumb detailCategory={content.category} detailTitle={content.title} locale={locale} page={routePage} />
    <main className="bg-white px-5 pb-24 pt-12 sm:px-8 sm:pt-16 md:pb-[5.25rem] lg:pb-22 lg:pt-20">
      <div className="mx-auto max-w-7xl">
        <div>
          <img alt="" className="aspect-[16/8] w-full rounded-lg object-cover sm:aspect-[16/7]" src={program.image} />
          <dl className="mt-4 flex flex-wrap items-center gap-2.5 text-xs font-bold text-brand-primary sm:text-sm">
            <div className="inline-flex items-center gap-1.5 rounded-md bg-brand-secondary/12 px-3 py-2"><dt className="sr-only">{page.category}</dt><Tag aria-hidden="true" className="size-4 text-brand-secondary" /><dd>{content.category}</dd></div>
            <div className="inline-flex items-center gap-1.5 rounded-md bg-brand-primary/8 px-3 py-2"><dt className="sr-only">{page.date}</dt><CalendarDays aria-hidden="true" className="size-4 text-brand-secondary" /><dd>{formatActivityDate(program.date, locale)}</dd></div>
            <div className="inline-flex items-center gap-1.5 rounded-md bg-brand-secondary/12 px-3 py-2"><dt className="sr-only">{page.location}</dt><MapPin aria-hidden="true" className="size-4 text-brand-secondary" /><dd>{content.location}</dd></div>
          </dl>
        </div>
        <div className="mt-10 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
          <article><h2 className="font-heading text-h2 font-extrabold leading-[1.18] tracking-tight text-brand-primary">{content.title}</h2><section className="mt-6 text-justify text-body-lg leading-8 text-muted"><BlogBody document={content.description} /></section></article>
          <aside className="space-y-8 lg:sticky lg:top-28">
            <form className="rounded-lg border border-border bg-white p-4 shadow-card" onSubmit={(event) => event.preventDefault()}><label className="sr-only" htmlFor="activity-search">{page.search}</label><div className="relative"><Search aria-hidden="true" className="absolute start-3 top-1/2 size-5 -translate-y-1/2 text-muted" /><input className="w-full rounded-md border border-border bg-white py-3 pe-3 ps-10 text-base text-ink outline-none transition-[box-shadow,border-color] duration-200 placeholder:text-muted hover:border-transparent hover:ring-2 hover:ring-brand-secondary/15 focus:border-transparent focus:ring-2 focus:ring-brand-secondary/20" id="activity-search" placeholder={page.searchPlaceholder} type="search" /></div></form>
            {related?.length > 0 && <section className="overflow-hidden rounded-lg border border-border bg-white shadow-card"><h3 className="border-b border-border px-5 py-4 font-heading text-base font-bold text-ink sm:px-6">{page.related}</h3><div className="divide-y divide-border">{related.map((item) => { const relatedContent = item.content[locale]; return <Link className="group flex gap-3 px-5 py-4 transition-colors hover:bg-surface-muted sm:px-6" key={item.id} to={localizedPath(locale, `activities/${item.slug}`)}><img alt="" className="size-16 shrink-0 rounded-md object-cover" src={item.image} /><span className="min-w-0"><span className="block text-xs font-semibold text-muted">{formatActivityDate(item.date, locale)}</span><span className="mt-1 line-clamp-2 text-sm font-bold leading-6 text-ink transition-colors group-hover:text-brand-primary">{relatedContent.title}</span></span></Link>; })}</div></section>}
            {related === null && <p role="alert">{m.error} <Button onClick={() => setAttempt((current) => current + 1)}>{m.retry}</Button></p>}
          </aside>
        </div>
      </div>
    </main>
  </>;
}
