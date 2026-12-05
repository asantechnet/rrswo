import { Newspaper, SlidersHorizontal } from "lucide-react";
import BlogCard from "../components/blog/BlogCard";
import { blogPageContent } from "../content/blogsContent";
import { blogRepository } from "../content/blogRepository";
import { useEffect, useState } from "react";
import { BlogCardSkeleton } from "../components/blog/BlogLoading";
import { blogPublicMessages } from "../components/blog/blogPublicMessages";
import Pagination from "../components/ui/Pagination";
import Button from "../components/ui/Button";
import SearchField from "../components/ui/SearchField";
import FilterPopover from "../components/ui/FilterPopover";
import Checkbox from "../components/ui/Checkbox";
import { blogMessages } from "../dashboard/blog/blogMessages";

export default function BlogPage({ locale }) {
  const content = blogPageContent[locale] ?? blogPageContent.en;
  const m = blogPublicMessages[locale] ?? blogPublicMessages.en;
  const labels = blogMessages[locale] ?? blogMessages.en;
  const dir = locale === "en" ? "ltr" : "rtl";
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState([]);
  const [pending, setPending] = useState([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [state, setState] = useState({ loading: true, items: [], lastPage: 1 });
  useEffect(() => { let active = true; const timer = setTimeout(() => { setState((current) => ({ ...current, loading: true, error: false })); blogRepository.list(locale, { page, search: search.trim() || undefined, categories: filters, includeFilters: true }).then((data) => { if (active) setState({ ...data, loading: false }); }).catch(() => { if (active) setState((current) => ({ ...current, items: [], loading: false, error: true })); }); }, 250); return () => { active = false; clearTimeout(timer); }; }, [locale, page, attempt, search, filters]);
  return (
    <main className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <header className="mx-auto max-w-3xl text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-brand-secondary"><Newspaper aria-hidden="true" className="size-5" />{content.eyebrow}</p>
          <h1 className="mt-4 font-heading text-h2 font-extrabold leading-tight tracking-tight text-brand-primary">{content.title}</h1>
        </header>
        <div className="mt-10 flex items-center justify-between gap-4 border-y border-border py-4 sm:mt-12">
          <SearchField className="min-w-0 flex-1 sm:max-w-xs" id="blog-search" label={m.search} clearLabel={labels.clearSearch} placeholder={m.searchPlaceholder} maxLength={100} value={search} dir={dir} onChange={(e) => { setSearch(e.target.value); setPage(1); }} onClear={() => { setSearch(""); setPage(1); }} />
          <FilterPopover hideTitle dir={dir} title={m.filters} open={filterOpen} onOpenChange={(open) => { if (open) setPending(filters); setFilterOpen(open); }} activeFilterCount={filters.length} activeFiltersLabel={labels.activeFilters} clearLabel={labels.resetFilters} applyLabel={labels.applyFilters} onClear={() => { setPending([]); setFilters([]); setPage(1); setFilterOpen(false); }} onApply={() => { setFilters(pending); setPage(1); }} trigger={<Button aria-label={m.filters} variant="outline" startIcon={<SlidersHorizontal className="size-4" />}><span className="hidden md:inline">{m.filters}</span></Button>}>
            <fieldset><legend className="text-sm font-extrabold text-ink">{m.category}</legend><div className="mt-2.5 grid gap-2">{state.categories?.length ? state.categories.map((category) => <label className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm text-muted transition hover:bg-surface-muted" key={category.id}><Checkbox checked={pending.includes(category.id)} onChange={() => setPending((current) => current.includes(category.id) ? current.filter((id) => id !== category.id) : [...current, category.id])} />{category.name}</label>) : <p className="text-sm text-muted">{m.noCategories}</p>}</div></fieldset>
          </FilterPopover>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {state.loading ? Array.from({ length: 6 }, (_, i) => <BlogCardSkeleton className="rounded-lg border border-border bg-white" key={i} />) : state.items.map((blog) => <BlogCard blog={blog} key={blog.id} label={content.readMore} locale={locale} minutesLabel={content.minutes} />)}
        </div>
        {state.loading && <p className="sr-only" role="status">{m.loading}</p>}
        {!state.loading && (state.error ? <div role="alert" className="mt-8 text-center"><p>{m.error}</p><Button className="mt-4" onClick={() => setAttempt((n) => n + 1)}>{m.retry}</Button></div> : state.items.length === 0 ? <p role="status" className="mt-8 text-center text-muted">{search.trim() || filters.length ? m.noResults : m.empty}</p> : state.lastPage > 1 && <Pagination dir={dir} previousLabel={m.previous} nextLabel={m.next} paginationLabel={m.page} pageIndex={page - 1} pageCount={state.lastPage} onPageChange={(n) => setPage(n + 1)} summary={`${m.page} ${page} / ${state.lastPage}`} />)}
      </div>
    </main>
  );
}
