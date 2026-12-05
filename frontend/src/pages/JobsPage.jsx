import { useEffect, useState } from "react";
import { BriefcaseBusiness, SlidersHorizontal } from "lucide-react";
import JobCard, { JobCardSkeleton } from "../components/jobs/JobCard";
import CommunityBanner from "../components/home/CommunityBanner";
import Button from "../components/ui/Button";
import { jobsPageContent } from "../content/jobsContent";
import { listPublicVacancies, mapVacancy } from "../content/vacancyApi";
import Pagination from "../components/ui/Pagination";
import SearchField from "../components/ui/SearchField";
import FilterPopover from "../components/ui/FilterPopover";
import { blogMessages } from "../dashboard/blog/blogMessages";

const states = {
  en: { loading: "Loading opportunities", empty: "There are no current opportunities available in this language.", error: "Could not load opportunities.", retry: "Try again", previous: "Previous page", next: "Next page", page: "Page" },
  fa: { loading: "در حال بارگذاری فرصت‌ها", empty: "در حال حاضر فرصتی به این زبان موجود نیست.", error: "بارگذاری فرصت‌ها ممکن نشد.", retry: "تلاش دوباره", previous: "صفحه قبل", next: "صفحه بعد", page: "صفحه" },
  ps: { loading: "د فرصتونو بارول", empty: "اوس مهال په دې ژبه کوم فرصت نشته.", error: "فرصتونه بار نه شول.", retry: "بیا هڅه وکړئ", previous: "مخکنۍ پاڼه", next: "راتلونکې پاڼه", page: "پاڼه" },
};

export default function JobsPage({ locale }) {
  const content = jobsPageContent[locale] ?? jobsPageContent.en;
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState({});
  const [pendingFilters, setPendingFilters] = useState({});
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const state = states[locale] ?? states.en;
  const labels = blogMessages[locale] ?? blogMessages.en;
  const dir = locale === "en" ? "ltr" : "rtl";

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true); setError(false);
      listPublicVacancies({ locale, search: search || undefined, ...selectedFilters, page, per_page: 12 })
        .then((data) => { if (active) setResult(data); })
        .catch(() => { if (active) setError(true); })
        .finally(() => { if (active) setLoading(false); });
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [locale, search, selectedFilters, page, retry]);

  const filterGroups = [
    { key: "departments", label: content.department, values: result?.filters?.department ?? [] },
    { key: "employment_types", label: content.employmentType, values: result?.filters?.employment_type ?? [] },
    { key: "locations", label: content.location, values: result?.filters?.location ?? [] },
  ];

  const toggleFilter = (key, value) => { setPendingFilters((current) => { const chosen = current[key] ?? []; const next = chosen.includes(value) ? chosen.filter((item) => item !== value) : [...chosen, value]; return { ...current, [key]: next.length ? next : undefined }; }); };

  return (
    <main className="bg-white px-5 pb-6 pt-16 sm:px-8 sm:pt-20 lg:pt-24">
      <div className="mx-auto max-w-7xl">
        <header className="mx-auto max-w-3xl text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-brand-secondary"><BriefcaseBusiness aria-hidden="true" className="size-5" />{content.eyebrow}</p>
          <h1 className="mt-4 font-heading text-h2 font-extrabold leading-tight tracking-tight text-brand-primary">{content.title}</h1>
        </header>

        <div className="mt-10 flex items-center justify-between gap-4 border-y border-border py-4 sm:mt-12">
          <SearchField className="min-w-0 flex-1 sm:max-w-xs" id="jobs-search" label={content.search} clearLabel={labels.clearSearch} placeholder={content.searchPlaceholder} maxLength={100} value={search} dir={dir} onChange={(e) => { setSearch(e.target.value); setPage(1); }} onClear={() => { setSearch(""); setPage(1); }} />
          <FilterPopover hideTitle dir={dir} title={content.filters} open={isFilterOpen} onOpenChange={(open) => { if (open) setPendingFilters(selectedFilters); setIsFilterOpen(open); }} activeFilterCount={Object.values(selectedFilters).reduce((count, values) => count + (values?.length || 0), 0)} activeFiltersLabel={labels.activeFilters} clearLabel={labels.resetFilters} applyLabel={labels.applyFilters} onClear={() => { setPendingFilters({}); setSelectedFilters({}); setPage(1); setIsFilterOpen(false); }} onApply={() => { setSelectedFilters(pendingFilters); setPage(1); }} trigger={<Button aria-label={content.filters} variant="outline" startIcon={<SlidersHorizontal className="size-4" />}><span className="hidden md:inline">{content.filters}</span></Button>}>
            {filterGroups.map((group) => <fieldset key={group.key}><legend className="text-sm font-extrabold text-ink">{group.label}</legend><div className="mt-2.5 grid gap-2">{group.values.map((value) => <label className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm text-muted transition hover:bg-surface-muted" key={value}><input checked={pendingFilters[group.key]?.includes(value) ?? false} className="size-4 rounded border-border text-brand-primary focus:ring-brand-secondary" onChange={() => toggleFilter(group.key, value)} type="checkbox" />{value}</label>)}</div></fieldset>)}
          </FilterPopover>
        </div>

        <div className="mt-8 flex items-center gap-3"><span className="size-2 rounded-full bg-brand-secondary" /><p className="text-sm font-bold text-ink">{content.allJobs}</p><span className="text-sm text-muted">({result?.total ?? 0})</span></div>
        {error && <p role="alert" className="mt-5">{state.error} <Button variant="outline" onClick={() => setRetry((n) => n + 1)}>{state.retry}</Button></p>}
        {!loading && !error && !result?.data.length && <p className="mt-8 text-center text-muted" role="status">{search || Object.values(selectedFilters).some(Boolean) ? content.noResults : state.empty}</p>}
        <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {loading ? <><span className="sr-only" role="status">{state.loading}</span>{[0, 1, 2].map((n) => <JobCardSkeleton key={n} />)}</> : !error && result?.data.map((job) => <JobCard Icon={BriefcaseBusiness} job={mapVacancy(job, locale)} key={job.id} labels={content} locale={locale} />)}
        </div>
        {!loading && !error && result?.last_page > 1 && <Pagination dir={locale === "en" ? "ltr" : "rtl"} pageIndex={page - 1} pageCount={result.last_page} onPageChange={(n) => setPage(n + 1)} previousLabel={state.previous} nextLabel={state.next} paginationLabel={state.page} summary={`${state.page} ${page} / ${result.last_page}`} />}
      </div>
      <CommunityBanner locale={locale} />
    </main>
  );
}
