import { useEffect, useRef, useState } from "react";
import { BriefcaseBusiness, ChevronDown, GraduationCap, HandHeart, Search, SlidersHorizontal, WalletCards } from "lucide-react";
import JobCard from "../components/jobs/JobCard";
import CommunityBanner from "../components/home/CommunityBanner";
import Button from "../components/ui/Button";
import { jobs, jobsPageContent } from "../content/jobsContent";

const jobIcons = {
  education: GraduationCap,
  finance: WalletCards,
  community: HandHeart,
};

export default function JobsPage({ locale }) {
  const content = jobsPageContent[locale] ?? jobsPageContent.en;
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState([]);
  const filterRef = useRef(null);

  useEffect(() => {
    if (!isFilterOpen) return undefined;
    const closeWhenClickedOutside = (event) => {
      if (!filterRef.current?.contains(event.target)) setIsFilterOpen(false);
    };
    document.addEventListener("pointerdown", closeWhenClickedOutside);
    return () => document.removeEventListener("pointerdown", closeWhenClickedOutside);
  }, [isFilterOpen]);

  const filterGroups = [
    { label: content.department, values: uniqueValues("department", locale) },
    { label: content.employmentType, values: uniqueValues("type", locale) },
    { label: content.location, values: uniqueValues("location", locale) },
  ];

  const toggleFilter = (value) => setSelectedFilters((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);

  return (
    <main className="bg-white px-5 pt-16 sm:px-8 sm:pt-20 lg:pt-24">
      <div className="mx-auto max-w-7xl">
        <header className="mx-auto max-w-3xl text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-brand-secondary"><BriefcaseBusiness aria-hidden="true" className="size-5" />{content.eyebrow}</p>
          <h1 className="mt-4 font-heading text-h2 font-extrabold leading-tight tracking-tight text-brand-primary">{content.title}</h1>
        </header>

        <div className="mt-10 flex flex-col justify-between gap-4 border-y border-border py-4 sm:mt-12 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <label className="sr-only" htmlFor="jobs-search">{content.search}</label>
            <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input className="min-h-11 w-full rounded-md border border-border bg-white py-2 pe-3 ps-10 text-sm text-ink outline-none transition-[box-shadow,border-color] duration-200 placeholder:text-muted hover:border-transparent hover:ring-2 hover:ring-brand-secondary/15 focus:border-transparent focus:ring-2 focus:ring-brand-secondary/20" id="jobs-search" placeholder={content.searchPlaceholder} type="search" />
          </div>
          <div className="relative" ref={filterRef}>
            <Button aria-controls="jobs-filters" aria-expanded={isFilterOpen} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-white px-4 text-sm font-extrabold text-brand-primary shadow-sm transition hover:border-brand-secondary hover:bg-brand-secondary/5" onClick={() => setIsFilterOpen((value) => !value)} size="none" variant="unstyled">
              <SlidersHorizontal aria-hidden="true" className="size-4" />{content.filters}<ChevronDown aria-hidden="true" className={`size-4 transition-transform ${isFilterOpen ? "rotate-180" : ""}`} />
            </Button>
            <section aria-hidden={!isFilterOpen} className={`ui-popover absolute end-0 top-[calc(100%+0.75rem)] z-10 w-[min(22rem,calc(100vw-2.5rem))] rounded-lg border border-border bg-white p-5 shadow-[0_1.25rem_3rem_rgb(14_35_102_/_0.16)] ${isFilterOpen ? "ui-popover--open" : "ui-popover--closed"}`} id="jobs-filters">
              <div className="flex items-start justify-between gap-4">
                <div><h2 className="font-heading text-base font-extrabold text-ink">{content.filters}</h2><p className="mt-1 text-xs leading-5 text-muted">{content.filterHint}</p></div>
                <Button className="shrink-0 text-xs font-bold text-brand-primary underline-offset-4 hover:underline" onClick={() => setSelectedFilters([])} size="none" variant="unstyled">{content.clearFilters}</Button>
              </div>
              <div className="mt-5 space-y-5">
                {filterGroups.map((group) => <fieldset key={group.label}><legend className="text-sm font-extrabold text-ink">{group.label}</legend><div className="mt-2.5 grid gap-2">{group.values.map((value) => <label className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm text-muted transition hover:bg-surface-muted" key={value}><input checked={selectedFilters.includes(value)} className="size-4 rounded border-border text-brand-primary focus:ring-brand-secondary" onChange={() => toggleFilter(value)} type="checkbox" />{value}</label>)}</div></fieldset>)}
              </div>
            </section>
          </div>
        </div>

        <div className="mt-8 flex items-center gap-3"><span className="size-2 rounded-full bg-brand-secondary" /><p className="text-sm font-bold text-ink">{content.allJobs}</p><span className="text-sm text-muted">({jobs.length})</span></div>
        <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {jobs.map((job) => <JobCard Icon={jobIcons[job.icon]} job={job} key={job.id} labels={content} locale={locale} />)}
        </div>
      </div>
      <CommunityBanner locale={locale} />
    </main>
  );
}

function uniqueValues(property, locale) {
  return [...new Set(jobs.map((job) => (job.content[locale] ?? job.content.en)[property]))];
}
