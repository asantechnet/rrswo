import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Pencil, SlidersHorizontal, Trash2 } from "lucide-react";
import { toast } from "sonner";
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
import Skeleton from "../../components/ui/Skeleton";
import { formatCalendarValue, valueToCalendarParts } from "../../components/ui/dateUtils";
import { deleteInformation, listInformation } from "../../content/informationPageApi";
import { informationMessages } from "../../content/informationMessages";
import { localizedPath } from "../../lib/localizedPath";
import EditorPage from "../components/editor/EditorPage";
import { blogMessages } from "../blog/blogMessages";

export function InformationListSkeleton({ locale, type }) {
  const m = informationMessages[locale] ?? informationMessages.en;
  return <EditorPage title={m[type]} description={m.pageDescriptions[type]} actions={<Skeleton className="h-10 w-28" />}><FilterBar label={m.search}><Skeleton className="h-10 min-w-0 flex-1" /><Skeleton className="h-10 w-10 md:w-24" /></FilterBar><DataTable columns={[{ header: type === "success-story" ? m.caption : m.title, accessorKey: "title" }, { header: m.status, accessorKey: "status" }, { header: m.pageCreated, accessorKey: "created_at" }, { header: m.actions, accessorKey: "actions", meta: { align: "end", loadingVariant: "actions" } }]} data={[]} isLoading loadingLabel={m.loading} tableLabel={m[type]} /></EditorPage>;
}

export default function InformationListPage({ locale, type }) {
  const m = informationMessages[locale] ?? informationMessages.en;
  const filters = blogMessages[locale] ?? blogMessages.en;
  const dir = locale === "en" ? "ltr" : "rtl";
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("updated_at");
  const [pending, setPending] = useState({ status: "", sort: "updated_at" });
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ data: [], meta: { total: 0, last_page: 1 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const path = (suffix = "") => localizedPath(locale, `dashboard/${type}${suffix}`);
  const load = useCallback(async (signal) => {
    setLoading(true); setError(false);
    try { const data = await listInformation(type, { search, status, sort, page }, signal); if (!signal?.aborted) setResult(data); }
    catch { if (!signal?.aborted) setError(true); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [type, search, status, sort, page]);
  useEffect(() => { const controller = new AbortController(); queueMicrotask(() => { if (!controller.signal.aborted) void load(controller.signal); }); return () => controller.abort(); }, [load]);
  async function remove() {
    setDeleting(true);
    try { await deleteInformation(type, selected.id); setSelected(null); toast.success(m.deleted); if (result.data.length === 1 && page > 1) setPage(page - 1); else await load(); }
    catch { toast.error(m.deleteFailed); }
    finally { setDeleting(false); }
  }
  const columns = [
    { id: "title", header: type === "success-story" ? m.caption : m.title, enableSorting: false, cell: ({ row }) => { const title = row.original.translations?.[locale]?.[type === "success-story" ? "caption" : "title"] || m.missing; const words = title.trim().split(/\s+/); const shortTitle = words.length > 6 ? `${words.slice(0, 6).join(" ")}…` : title; return <Link aria-label={title} className="block max-w-72 truncate font-bold text-brand-primary hover:underline" to={path(`/${row.original.id}/edit`)}>{shortTitle}</Link>; } },
    { id: "status", header: m.status, enableSorting: false, cell: ({ row }) => <Badge variant={row.original.status === "published" ? "success" : "neutral"}>{m[row.original.status]}</Badge> },
    { accessorKey: "created_at", header: m.pageCreated, enableSorting: false, cell: ({ row }) => { const date = row.original.created_at; const parts = date && valueToCalendarParts(date, locale, "date"); return parts ? <time dateTime={date}>{formatCalendarValue(parts, locale, "date")}</time> : "—"; } },
    { id: "actions", header: m.actions, enableSorting: false, meta: { align: "end", loadingVariant: "actions" }, cell: ({ row }) => <div className="flex justify-end gap-2"><Link aria-label={m.edit} className="inline-flex size-9 items-center justify-center rounded-md border border-border text-brand-primary hover:bg-brand-secondary/10" to={path(`/${row.original.id}/edit`)}><Pencil className="size-4" aria-hidden="true" /></Link><Button aria-label={m.delete} variant="unstyled" size="none" className="inline-flex size-9 items-center justify-center rounded-md border border-border text-red-700 hover:bg-red-50" onClick={() => setSelected(row.original)}><Trash2 className="size-4" aria-hidden="true" /></Button></div> },
  ];
  return <EditorPage title={m[type]} description={m.pageDescriptions[type]} actions={<Button onClick={() => navigate(path("/new"))}>{m.add}</Button>}>
    <FilterBar dir={dir} label={filters.filters}>
      <SearchField className="min-w-0 flex-1" label={m.search} placeholder={m.search} clearLabel={m.clear} dir={dir} maxLength={100} value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} onClear={() => { setSearch(""); setPage(1); }} />
      <FilterPopover hideTitle dir={dir} title={filters.filters} open={filterOpen} onOpenChange={(open) => { if (open) setPending({ status, sort }); setFilterOpen(open); }} activeFilterCount={Number(Boolean(status)) + Number(sort !== "updated_at")} activeFiltersLabel={filters.activeFilters} clearLabel={filters.resetFilters} applyLabel={filters.applyFilters} onClear={() => { if (!status && sort === "updated_at" && page === 1) void load(); setPending({ status: "", sort: "updated_at" }); setStatus(""); setSort("updated_at"); setPage(1); setFilterOpen(false); }} onApply={() => { setStatus(pending.status); setSort(pending.sort); setPage(1); }} trigger={<Button aria-label={filters.filters} variant="outline" startIcon={<SlidersHorizontal className="size-4" />}><span className="hidden md:inline">{filters.filters}</span></Button>}>
        <Field label={m.status}><DropdownSelect dir={dir} value={pending.status || "all"} onValueChange={(value) => setPending((current) => ({ ...current, status: value === "all" ? "" : value }))} options={[{ value: "all", label: m.all }, { value: "draft", label: m.draft }, { value: "published", label: m.published }]} /></Field>
        <Field label={filters.sortBy}><DropdownSelect dir={dir} value={pending.sort} onValueChange={(value) => setPending((current) => ({ ...current, sort: value }))} options={[{ value: "updated_at", label: filters.updated }, { value: "created_at", label: m.pageCreated }, { value: "title", label: type === "success-story" ? m.caption : m.title }]} /></Field>
      </FilterPopover>
    </FilterBar>
    <DataTable columns={columns} data={result.data} dir={dir} isLoading={loading} loadingLabel={m.loading} error={error} errorTitle={m.failed} errorMessage={m.failed} onRetry={() => void load()} retryLabel={m.retry} emptyTitle={search || status ? m.noResults : m.empty} emptyMessage={search || status ? filters.noResultsDescription : m.emptyDescription} emptyAction={search || status ? undefined : <Button onClick={() => navigate(path("/new"))}>{m.add}</Button>} tableLabel={m[type]} manualPagination />
    <Pagination dir={dir} previousLabel={m.previous} nextLabel={m.next} paginationLabel={m.page} pageIndex={page - 1} pageCount={result.meta.last_page || 1} onPageChange={(index) => setPage(index + 1)} summary={`${m.page} ${page} ${m.of} ${result.meta.last_page || 1} · ${result.meta.total}`} />
    <ConfirmationDialog open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelected(null); }} title={m.deleteTitle} description={m.deleteDescription} cancelLabel={m.cancel} confirmLabel={m.delete} confirmVariant="destructive" isPending={deleting} pendingLabel={m.loading} onConfirm={() => void remove()} dir={dir} />
  </EditorPage>;
}
