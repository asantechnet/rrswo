import { useEffect, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import ActivityCard from "../components/activities/ActivityCard";
import { ActivityCardSkeleton } from "../components/activities/ActivityLoading";
import Button from "../components/ui/Button";
import Checkbox from "../components/ui/Checkbox";
import FilterPopover from "../components/ui/FilterPopover";
import SearchField from "../components/ui/SearchField";
import { activityPageContent } from "../content/activitiesContent";
import { listPublicProgramCategories, listPublicPrograms, mapProgram } from "../content/programApi";
import { blogMessages } from "../dashboard/blog/blogMessages";

const messages = {
  en: { loading: "Loading programs", empty: "There are no programs available in this language.", error: "Programs could not be loaded.", retry: "Try again", filters: "Filters", search: "Search programs", category: "Category", noCategories: "No categories available.", noResults: "No programs match your search or filters." },
  fa: { loading: "برنامه‌ها در حال بارگذاری هستند", empty: "برنامه‌ای به این زبان موجود نیست.", error: "بارگذاری برنامه‌ها ممکن نشد.", retry: "تلاش دوباره", filters: "فیلترها", search: "جستجوی برنامه‌ها", category: "دسته‌بندی", noCategories: "دسته‌بندی موجود نیست.", noResults: "برنامه‌ای با جستجو یا فیلترها مطابقت ندارد." },
  ps: { loading: "پروګرامونه باریږي", empty: "په دې ژبه کې پروګرام نشته.", error: "پروګرامونه بار نه شول.", retry: "بیا هڅه وکړئ", filters: "فلټرونه", search: "پروګرامونه ولټوئ", category: "کتګوري", noCategories: "کتګورۍ نشته.", noResults: "ستاسو له لټون یا فلټرونو سره سم پروګرام نشته." },
};

export default function ActivitiesPage({ locale, categorySlug }) {
  const page = activityPageContent[locale] ?? activityPageContent.en;
  const m = messages[locale] ?? messages.en;
  const labels = blogMessages[locale] ?? blogMessages.en;
  const dir = locale === "en" ? "ltr" : "rtl";
  const [state, setState] = useState({ loading: true, items: [] });
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState([]);
  const [pending, setPending] = useState([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    listPublicProgramCategories(locale).then((items) => { if (active) setCategories(items); }).catch(() => { if (active) setCategories([]); });
    return () => { active = false; };
  }, [locale]);

  useEffect(() => {
    let active = true;
    const category = categorySlug ? categories.find((item) => item.slug === categorySlug) : null;
    if (categorySlug && categories.length && !category) { queueMicrotask(() => { if (active) setState({ loading: false, items: [], error: false }); }); return () => { active = false; }; }
    queueMicrotask(() => { if (active) setState({ loading: true, items: [] }); });
    listPublicPrograms({ locale, per_page: 50, search: search.trim() || undefined, categories: category ? [category.id] : filters }).then((result) => {
      if (active) setState({ loading: false, items: result.data.map((program) => mapProgram(program, locale)) });
    }).catch(() => { if (active) setState({ loading: false, items: [], error: true }); });
    return () => { active = false; };
  }, [attempt, categories, categorySlug, filters, locale, search]);

  const filteredPage = Boolean(categorySlug);
  return <main className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:py-24"><div className="mx-auto max-w-7xl">
    {!filteredPage && <div className="flex items-center justify-between gap-4 border-y border-border py-4"><SearchField className="min-w-0 flex-1 sm:max-w-xs" id="program-search" label={m.search} clearLabel={labels.clearSearch} placeholder={m.search} maxLength={100} value={search} dir={dir} onChange={(event) => setSearch(event.target.value)} onClear={() => setSearch("")} /><FilterPopover hideTitle dir={dir} title={m.filters} open={filterOpen} onOpenChange={(open) => { if (open) setPending(filters); setFilterOpen(open); }} activeFilterCount={filters.length} activeFiltersLabel={labels.activeFilters} clearLabel={labels.resetFilters} applyLabel={labels.applyFilters} onClear={() => { setPending([]); setFilters([]); setFilterOpen(false); }} onApply={() => setFilters(pending)} trigger={<Button aria-label={m.filters} variant="outline" startIcon={<SlidersHorizontal className="size-4" />}><span className="hidden md:inline">{m.filters}</span></Button>}><fieldset><legend className="text-sm font-extrabold text-ink">{m.category}</legend><div className="mt-2.5 grid gap-2">{categories.length ? categories.map((category) => <label className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm text-muted transition hover:bg-surface-muted" key={category.id}><Checkbox checked={pending.includes(category.id)} onChange={() => setPending((current) => current.includes(category.id) ? current.filter((id) => id !== category.id) : [...current, category.id])} />{category.name}</label>) : <p className="text-sm text-muted">{m.noCategories}</p>}</div></fieldset></FilterPopover></div>}
    <div className={`${filteredPage ? "" : "mt-8"} grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5`}>{state.loading ? Array.from({ length: 6 }, (_, index) => <ActivityCardSkeleton key={index} />) : state.items.map((activity) => <ActivityCard activity={activity} key={activity.id} label={page.readMore} locale={locale} />)}</div>
    {state.loading && <p className="sr-only" role="status">{m.loading}</p>}{!state.loading && state.error && <div className="mt-8 text-center" role="alert"><p>{m.error}</p><Button className="mt-4" onClick={() => setAttempt((current) => current + 1)}>{m.retry}</Button></div>}{!state.loading && !state.error && !state.items.length && <p className="mt-8 text-center text-muted" role="status">{search || filters.length ? m.noResults : m.empty}</p>}
  </div></main>;
}
