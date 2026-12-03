import { ArrowLeft, BriefcaseBusiness, CalendarDays, Check, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { jobs, jobsPageContent } from "../content/jobsContent";
import { localizedPath } from "../lib/localizedPath";

export default function JobDetailPage({ job, locale }) {
  const page = jobsPageContent[locale] ?? jobsPageContent.en;
  const content = job.content[locale] ?? job.content.en;
  const related = jobs.filter((item) => item.id !== job.id).slice(0, 2);

  return (
    <main className="bg-white px-5 pb-24 pt-12 sm:px-8 sm:pb-28 sm:pt-16 lg:pb-32 lg:pt-20">
      <div className="mx-auto max-w-7xl">
        <Link className="inline-flex items-center gap-2 text-sm font-extrabold text-brand-primary transition hover:text-brand-secondary" to={localizedPath(locale, "jobs")}><ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />{page.backToJobs}</Link>
        <div className="mt-7 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
          <article>
            <p className="text-sm font-bold uppercase tracking-[0.12em] text-brand-secondary">{content.department}</p>
            <h1 className="mt-3 font-heading text-h2 font-extrabold leading-tight tracking-tight text-brand-primary">{content.title}</h1>
            <p className="mt-5 max-w-3xl text-body-lg leading-8 text-muted">{content.summary}</p>
            <section className="mt-10 border-t border-border pt-8"><h2 className="font-heading text-h4 font-extrabold text-ink">{page.overview}</h2><p className="mt-4 text-base leading-8 text-muted sm:text-lg">{content.overview}</p></section>
            <DetailList heading={page.responsibilities} items={content.responsibilities} />
            <DetailList heading={page.qualifications} items={content.qualifications} />
            <section className="mt-10 rounded-lg border border-brand-secondary/25 bg-brand-secondary/[0.07] p-6 sm:p-7"><h2 className="font-heading text-h4 font-extrabold text-brand-primary">{page.howToApply}</h2><p className="mt-3 leading-7 text-muted">{page.applicationNotice}</p></section>
          </article>
          <aside className="space-y-6 lg:sticky lg:top-28">
            <section className="rounded-lg border border-border bg-white p-5 shadow-card"><h2 className="font-heading text-base font-extrabold text-ink">{page.jobDetails}</h2><dl className="mt-5 space-y-4 text-sm"><Info icon={BriefcaseBusiness} label={page.employmentType} value={content.type} /><Info icon={MapPin} label={page.location} value={content.location} /><Info icon={CalendarDays} label={page.deadline} value={content.deadline} /></dl></section>
            <section className="overflow-hidden rounded-lg border border-border bg-white shadow-card"><h2 className="border-b border-border px-5 py-4 font-heading text-base font-extrabold text-ink">{page.related}</h2><div className="divide-y divide-border">{related.map((item) => { const relatedContent = item.content[locale] ?? item.content.en; return <Link className="block px-5 py-4 transition hover:bg-surface-muted" key={item.id} to={localizedPath(locale, `jobs/${item.id}`)}><span className="block text-xs font-bold text-brand-secondary">{relatedContent.type}</span><span className="mt-1 block text-sm font-extrabold leading-6 text-ink">{relatedContent.title}</span></Link>; })}</div></section>
          </aside>
        </div>
      </div>
    </main>
  );
}

function DetailList({ heading, items }) {
  return <section className="mt-10 border-t border-border pt-8"><h2 className="font-heading text-h4 font-extrabold text-ink">{heading}</h2><ul className="mt-5 space-y-3">{items.map((item) => <li className="flex gap-3 leading-7 text-muted" key={item}><Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-brand-secondary" />{item}</li>)}</ul></section>;
}

function Info({ icon: Icon, label, value }) {
  return <div className="flex gap-3"><Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-secondary" /><div><dt className="text-xs font-bold text-muted">{label}</dt><dd className="mt-0.5 font-bold leading-6 text-ink">{value}</dd></div></div>;
}
