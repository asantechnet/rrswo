import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
} from "lucide-react";
import { Link } from "react-router-dom";
import { localizedPath } from "../../lib/localizedPath";
import Skeleton from "../ui/Skeleton";

const iconClasses = {
  education: "bg-brand-secondary/15 text-brand-primary",
  finance: "bg-emerald-50 text-emerald-700",
  community: "bg-amber-50 text-amber-700",
};

export function JobCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4"><Skeleton className="size-12 shrink-0 rounded-lg" /><Skeleton className="h-6 w-24 rounded-full" /></div>
      <Skeleton className="mt-5 h-7 w-4/5" />
      <Skeleton className="mt-2 h-5 w-2/5" />
      <div className="mt-4 space-y-2"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" /></div>
      <div className="mt-6 grid gap-3 border-t border-border pt-5"><div className="flex items-center gap-2.5"><Skeleton className="size-4 shrink-0" /><Skeleton className="h-4 w-28" /></div><div className="flex items-center gap-2.5"><Skeleton className="size-4 shrink-0" /><Skeleton className="h-4 w-32" /></div></div>
      <Skeleton className="mt-6 h-5 w-28" />
    </div>
  );
}

export default function JobCard({ job, locale, labels, Icon }) {
  const content = job.content[locale] ?? job.content.en;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-border bg-white p-5 shadow-card transition duration-300 before:absolute before:inset-x-0 before:top-0 before:h-1 before:origin-left before:scale-x-0 before:bg-brand-secondary before:transition-transform before:duration-300 hover:-translate-y-1.5 hover:border-brand-secondary/45 hover:shadow-[0_1.5rem_3rem_var(--brand-primary-shadow-16)] hover:before:scale-x-100 motion-reduce:transition-none sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <span
          className={`grid size-12 shrink-0 place-items-center rounded-lg ${iconClasses[job.icon] ?? iconClasses.education}`}
        >
          <Icon aria-hidden="true" className="size-6" />
        </span>
        <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-bold text-brand-primary">
          {content.type}
        </span>
      </div>
      <h2 className="mt-5 font-heading text-xl font-extrabold leading-snug tracking-tight text-ink transition duration-300 group-hover:translate-x-1 group-hover:text-brand-primary rtl:group-hover:-translate-x-1">
        {content.title}
      </h2>
      <p className="mt-2 text-sm font-semibold text-brand-secondary">
        {content.department}
      </p>
      <p className="mt-4 text-sm leading-6 text-muted">{content.summary}</p>
      <dl className="mt-6 grid gap-3 border-t border-border pt-5 text-sm">
        <div className="flex items-center gap-2.5 text-muted">
          <MapPin
            aria-hidden="true"
            className="size-4 shrink-0 text-brand-secondary"
          />
          <dt className="sr-only">{labels.location}</dt>
          <dd>{content.location}</dd>
        </div>
        <div className="flex items-center gap-2.5 text-muted">
          <CalendarDays
            aria-hidden="true"
            className="size-4 shrink-0 text-brand-secondary"
          />
          <dt className="sr-only">{labels.deadline}</dt>
          <dd>{content.deadline}</dd>
        </div>
      </dl>
      <span className="mt-6 inline-flex items-center gap-2 self-start text-sm font-extrabold text-brand-primary transition group-hover:gap-3">
        {labels.viewDetails}
        <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
      </span>
      <BriefcaseBusiness
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-8 -end-8 size-28 text-brand-primary/[0.035]"
      />
      <Link
        aria-label={`${labels.viewDetails}: ${content.title}`}
        className="absolute inset-0 z-10 rounded-lg focus-visible:outline-offset-[-0.25rem]"
        to={localizedPath(locale, `jobs/${job.slug}`)}
      />
    </article>
  );
}
