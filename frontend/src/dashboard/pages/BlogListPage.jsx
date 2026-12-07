import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Image, Pencil, SlidersHorizontal, Trash2 } from "lucide-react";
import { getApiError } from "../../api/httpClient";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import ConfirmationDialog from "../../components/ui/ConfirmationDialog";
import DataTable from "../../components/ui/DataTable";
import DropdownSelect from "../../components/ui/DropdownSelect";
import Field from "../../components/ui/Field";
import FilterBar from "../../components/ui/FilterBar";
import FilterPopover from "../../components/ui/FilterPopover";
import Pagination from "../../components/ui/Pagination";
import SearchField from "../../components/ui/SearchField";
import Tooltip from "../../components/ui/Tooltip";
import { formatCalendarValue, valueToCalendarParts } from "../../components/ui/dateUtils";
import { localizedPath } from "../../lib/localizedPath";
import EditorPage from "../components/editor/EditorPage";
import { categoryMessages } from "../components/categoryMessages";
import { deletePost, listCategories, listPosts } from "../blog/blogApi";
import { blogMessages } from "../blog/blogMessages";

export default function BlogListPage({ locale }) {
  const m = blogMessages[locale] ?? blogMessages.en;
  const navigate = useNavigate();
  const dir = locale === "en" ? "ltr" : "rtl";
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("updated_at");
  const [pendingFilters, setPendingFilters] = useState({ status:"", category:"", sort:"updated_at" });
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ data: [], meta: { last_page: 1, total: 0 } });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const load = useCallback(async (signal) => {
    setLoading(true); setError("");
    try {
      const data = await listPosts({ search, status, category_id: category || undefined, sort, page });
      if (!signal?.aborted) setResult(data);
    } catch (e) { if (!signal?.aborted) setError(getApiError(e).message || m.failed); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [search, status, category, sort, page, m.failed]);
  useEffect(() => { const controller = new AbortController(); queueMicrotask(() => { if (!controller.signal.aborted) void load(controller.signal); }); return () => controller.abort(); }, [load]);
  useEffect(() => { let active = true; listCategories().then((data) => { if (active) setCategories(data); }).catch(() => { if (active) toast.error(m.failed); }); return () => { active = false; }; }, [m.failed]);
  async function remove() {
    setDeleting(true);
    try { await deletePost(selected.id); setSelected(null); toast.success(m.deleted); await load(); }
    catch (e) { toast.error(getApiError(e).message || m.deleteFailed); }
    finally { setDeleting(false); }
  }
  const columns = [
    { accessorKey: "translations", header: m.title, meta:{ loadingVariant:"imageTitle" }, enableSorting: false, cell: ({ row }) => {
      const post = row.original;
      const title = post.translations?.[locale]?.title || post.translations?.en?.title || post.slug;
      const words = title.trim().split(/\s+/);
      const shortTitle = words.length > 7 ? `${words.slice(0, 7).join(" ")}…` : title;
      return <Link className="flex min-w-0 max-w-72 items-center gap-3 rounded font-bold text-brand-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary" to={localizedPath(locale, `dashboard/blog/${post.id}/edit`)} aria-label={title}>
        {post.featured_media?.url ? <img src={post.featured_media.url} alt="" className="size-10 shrink-0 rounded border border-border object-cover" /> : <span className="flex size-10 shrink-0 items-center justify-center rounded border border-border bg-surface-muted text-muted"><Image aria-hidden="true" className="size-4" /></span>}
        <span className="min-w-0 truncate">{shortTitle}</span>
      </Link>;
    } },
    { accessorKey: "category", header: m.category, enableSorting: false, cell: ({ row }) => row.original.category?.names?.[locale] || row.original.category?.names?.en || categoryMessages[locale].unavailable },
    { accessorKey: "status", header: m.status, enableSorting: false, cell: ({ row }) => <Badge variant={row.original.status === "published" ? "success" : "warning"}>{m[row.original.status]}</Badge> },
    { accessorKey: "published_at", header: m.date, enableSorting: false, cell: ({ row }) => {
      const date = row.original.published_at;
      const parts = date && valueToCalendarParts(date, locale, "date");
      return parts ? <time dateTime={date}>{formatCalendarValue(parts, locale, "date")}</time> : "—";
    } },
    { id: "actions", header: m.actions, meta:{ align:"end", loadingVariant:"actions" }, enableSorting: false, cell: ({ row }) => <div className="flex justify-end gap-2"><Tooltip content={m.edit}><Link aria-label={m.edit} className="inline-flex size-8 items-center justify-center rounded-md border border-gray-200 text-brand-primary hover:bg-brand-secondary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary sm:size-9" to={localizedPath(locale, `dashboard/blog/${row.original.id}/edit`)}><Pencil aria-hidden="true" className="size-3.5 sm:size-4" /></Link></Tooltip><Tooltip content={m.delete}><Button aria-label={m.delete} variant="unstyled" size="none" className="inline-flex size-8 items-center justify-center rounded-md border border-gray-200 text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary sm:size-9" onClick={() => setSelected(row.original)}><Trash2 aria-hidden="true" className="size-3.5 sm:size-4" /></Button></Tooltip></div> },
  ];
  const clearFilters = () => { if (!status && !category && sort === "updated_at" && page === 1) void load(); setPendingFilters({ status:"", category:"", sort:"updated_at" }); setStatus(""); setCategory(""); setSort("updated_at"); setPage(1); setFilterOpen(false); };
  return <EditorPage title={m.title} description={m.description} actions={<Button onClick={() => navigate(localizedPath(locale, "dashboard/blog/new"))}>{m.create}</Button>}>
    <FilterBar dir={dir} label={m.filters}>
      <SearchField className="min-w-0 flex-1" label={m.search} placeholder={m.search} clearLabel={m.clearSearch} dir={dir} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} onClear={() => { setSearch(""); setPage(1); }} />
      <FilterPopover hideTitle dir={dir} title={m.filters} open={filterOpen} onOpenChange={(open) => { if (open) setPendingFilters({ status, category, sort }); setFilterOpen(open); }} activeFilterCount={Number(!!status) + Number(!!category) + Number(sort !== "updated_at")} activeFiltersLabel={m.activeFilters} clearLabel={m.resetFilters} applyLabel={m.applyFilters} onClear={clearFilters} onApply={() => { setStatus(pendingFilters.status); setCategory(pendingFilters.category); setSort(pendingFilters.sort); setPage(1); }} trigger={<Button aria-label={m.filters} variant="outline" startIcon={<SlidersHorizontal className="size-4" />}><span className="hidden md:inline">{m.filters}</span></Button>}>
        <Field label={m.status}><DropdownSelect dir={dir} value={pendingFilters.status || "all"} onValueChange={(v) => setPendingFilters((current) => ({ ...current, status:v === "all" ? "" : v }))} options={[{value:"all",label:m.all},{value:"draft",label:m.draft},{value:"published",label:m.published}]} /></Field>
        <Field label={m.category}><DropdownSelect dir={dir} value={pendingFilters.category || "all"} onValueChange={(v) => setPendingFilters((current) => ({ ...current, category:v === "all" ? "" : v }))} options={[{value:"all",label:m.all},...categories.map((item) => ({value:String(item.id),label:item.names?.[locale] || item.names?.en}))]} /></Field>
        <Field label={m.sortBy}><DropdownSelect dir={dir} value={pendingFilters.sort} onValueChange={(v) => setPendingFilters((current) => ({ ...current, sort:v }))} options={[{value:"updated_at",label:m.updated},{value:"published_at",label:m.date},{value:"title",label:m.title}]} /></Field>
      </FilterPopover>
    </FilterBar>
    <DataTable columns={columns} data={result.data || []} dir={dir} isLoading={loading} loadingLabel={m.loadingPosts} error={error} errorTitle={m.failed} errorMessage={error} onRetry={() => void load()} retryLabel={m.retry} emptyTitle={search || status || category ? m.noResults : m.empty} emptyMessage={search || status || category ? m.noResultsDescription : m.emptyDescription} emptyAction={search || status || category ? undefined : <Button onClick={() => navigate(localizedPath(locale, "dashboard/blog/new"))}>{m.create}</Button>} tableLabel={m.title} manualPagination />
    <Pagination dir={dir} previousLabel={m.previous} nextLabel={m.next} paginationLabel={m.page} pageIndex={page - 1} pageCount={result.meta?.last_page || 1} onPageChange={(index) => setPage(index + 1)} summary={`${m.page} ${page} ${m.of} ${result.meta?.last_page || 1} · ${result.meta?.total || 0}`} />
    <ConfirmationDialog open={!!selected} onOpenChange={(open) => { if (!open) setSelected(null); }} title={m.deleteTitle} description={m.deleteDescription} cancelLabel={m.cancel} confirmLabel={m.confirmDelete} confirmVariant="destructive" isPending={deleting} pendingLabel={m.deleting} onConfirm={() => void remove()} dir={dir} />
  </EditorPage>;
}
