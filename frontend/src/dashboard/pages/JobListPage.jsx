import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Pencil, SlidersHorizontal, Trash2 } from "lucide-react";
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
import { deleteVacancy, listVacancies } from "../../content/vacancyApi";
import { localizedPath } from "../../lib/localizedPath";
import EditorPage from "../components/editor/EditorPage";
import { jobMessages } from "./jobMessages";
import { blogMessages } from "../blog/blogMessages";

export default function JobListPage({ locale }) {
  const m = jobMessages[locale] ?? jobMessages.en;
  const filters = blogMessages[locale] ?? blogMessages.en;
  const dir = locale === "en" ? "ltr" : "rtl";
  const navigate = useNavigate();
  const [search, setSearch] = useState(""); const [status, setStatus] = useState("");
  const [sort, setSort] = useState("updated_at"); const [page, setPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);
  const [pending, setPending] = useState({ status: "", sort: "updated_at" });
  const [result, setResult] = useState({ data: [], meta: {} }); const [loading, setLoading] = useState(true);
  const [error, setError] = useState(""); const [selected, setSelected] = useState(null); const [deleting, setDeleting] = useState(false);
  const load = useCallback(async (signal) => {
    setLoading(true); setError("");
    try { const data = await listVacancies({ search, status: status || undefined, sort, page }); if (!signal?.aborted) setResult(data); }
    catch { if (!signal?.aborted) setError(m.failed); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [search, status, sort, page, m.failed]);
  useEffect(() => { const controller = new AbortController(); queueMicrotask(() => { if (!controller.signal.aborted) void load(controller.signal); }); return () => controller.abort(); }, [load]);
  async function remove() { setDeleting(true); try { await deleteVacancy(selected.id); setSelected(null); toast.success(m.deleted); if (page > 1 && result.data.length === 1) setPage(page - 1); else await load(); } catch { toast.error(m.deleteFailed); } finally { setDeleting(false); } }
  const columns = [
    { id: "title", header: m.titleField, enableSorting: false, cell: ({ row }) => {
      const job = row.original;
      const title = job.translations?.[locale]?.title || job.translations?.en?.title || "—";
      const words = title.trim().split(/\s+/);
      const shortTitle = words.length > 7 ? `${words.slice(0, 7).join(" ")}…` : title;
      return <Link className="flex min-w-0 max-w-72 items-center gap-3 rounded font-bold text-brand-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary" to={localizedPath(locale, `dashboard/jobs/${job.id}/edit`)} aria-label={title}><span className="min-w-0 truncate">{shortTitle}</span></Link>;
    } },
    { id: "department", header: m.department, cell: ({ row }) => row.original.translations?.[locale]?.department || row.original.translations?.en?.department || "—" },
    { accessorKey: "status", header: m.status, enableSorting: false, cell: ({ row }) => <Badge variant={row.original.status === "published" ? "success" : "warning"}>{m[row.original.status]}</Badge> },
    { accessorKey: "closing_date", header: m.date, enableSorting: false, cell: ({ row }) => { const date = row.original.closing_date; return date ? <time dateTime={date}>{formatCalendarValue(valueToCalendarParts(date, locale, "date"), locale, "date")}</time> : "—"; } },
    { id: "actions", header: m.actions, meta: { align: "end", loadingVariant: "actions" }, enableSorting: false, cell: ({ row }) => <div className="flex justify-end gap-2"><Tooltip content={m.edit}><Link aria-label={m.edit} className="inline-flex size-8 items-center justify-center rounded-md border border-gray-200 text-brand-primary hover:bg-brand-secondary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary sm:size-9" to={localizedPath(locale, `dashboard/jobs/${row.original.id}/edit`)}><Pencil aria-hidden="true" className="size-3.5 sm:size-4" /></Link></Tooltip><Tooltip content={m.delete}><Button aria-label={m.delete} variant="unstyled" size="none" className="inline-flex size-8 items-center justify-center rounded-md border border-gray-200 text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary sm:size-9" onClick={() => setSelected(row.original)}><Trash2 aria-hidden="true" className="size-3.5 sm:size-4" /></Button></Tooltip></div> },
  ];
  return <EditorPage title={m.title} description={m.description} actions={<Button onClick={() => navigate(localizedPath(locale, "dashboard/jobs/new"))}>{m.create}</Button>}>
    <FilterBar dir={dir} label={m.search}>
      <SearchField className="min-w-0 flex-1" label={m.search} clearLabel={locale === "fa" ? "پاک کردن جستجو" : locale === "ps" ? "لټون پاک کړئ" : "Clear search"} placeholder={m.search} maxLength={100} value={search} dir={dir} onChange={(e) => { setSearch(e.target.value); setPage(1); }} onClear={() => { setSearch(""); setPage(1); }} />
      <FilterPopover hideTitle dir={dir} title={filters.filters} open={filterOpen} onOpenChange={(open) => { if (open) setPending({ status, sort }); setFilterOpen(open); }} activeFilterCount={Number(!!status) + Number(sort !== "updated_at")} activeFiltersLabel={filters.activeFilters} clearLabel={filters.resetFilters} applyLabel={filters.applyFilters} onClear={() => { if (!status && sort === "updated_at" && page === 1) void load(); setPending({ status: "", sort: "updated_at" }); setStatus(""); setSort("updated_at"); setPage(1); setFilterOpen(false); }} onApply={() => { setStatus(pending.status); setSort(pending.sort); setPage(1); }} trigger={<Button aria-label={filters.filters} variant="outline" startIcon={<SlidersHorizontal className="size-4" />}><span className="hidden md:inline">{filters.filters}</span></Button>}>
        <Field label={m.status}><DropdownSelect dir={dir} value={pending.status || "all"} onValueChange={(v) => setPending((current) => ({ ...current, status: v === "all" ? "" : v }))} options={[{value:"all", label:m.all}, {value:"draft", label:m.draft}, {value:"published", label:m.published}]} /></Field>
        <Field label={m.sort}><DropdownSelect dir={dir} value={pending.sort} onValueChange={(v) => setPending((current) => ({ ...current, sort: v }))} options={[{value:"updated_at", label:m.updated}, {value:"closing_date", label:m.date}, {value:"title", label:m.titleField}]} /></Field>
      </FilterPopover>
    </FilterBar>
    <DataTable columns={columns} data={result.data || []} dir={dir} isLoading={loading} loadingLabel={m.loading} error={error} errorTitle={m.failed} errorMessage={error} onRetry={() => void load()} retryLabel={m.retry} emptyTitle={search || status ? m.noResults : m.empty} emptyMessage={search || status ? filters.noResultsDescription : m.emptyDescription} emptyAction={search || status ? undefined : <Button onClick={() => navigate(localizedPath(locale, "dashboard/jobs/new"))}>{m.create}</Button>} tableLabel={m.title} manualPagination />
    <Pagination dir={dir} previousLabel={m.previous} nextLabel={m.next} paginationLabel={m.page} pageIndex={page - 1} pageCount={result.meta?.last_page || 1} onPageChange={(n) => setPage(n + 1)} summary={`${m.page} ${page} / ${result.meta?.last_page || 1} · ${result.meta?.total || 0}`} />
    <ConfirmationDialog open={!!selected} onOpenChange={(open) => { if (!open) setSelected(null); }} title={m.deleteTitle} description={m.deleteDescription} cancelLabel={m.cancel} confirmLabel={m.confirmDelete} confirmVariant="destructive" isPending={deleting} pendingLabel={m.deleting} onConfirm={() => void remove()} dir={dir} />
  </EditorPage>;
}
