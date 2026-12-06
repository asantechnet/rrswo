import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CircleHelp, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getApiError } from "../../api/httpClient";
import Badge from "../../components/ui/Badge";
import { serviceIcons } from "../../components/services/serviceIcons";
import Button from "../../components/ui/Button";
import ConfirmationDialog from "../../components/ui/ConfirmationDialog";
import DataTable from "../../components/ui/DataTable";
import FilterBar from "../../components/ui/FilterBar";
import Pagination from "../../components/ui/Pagination";
import SearchField from "../../components/ui/SearchField";
import Skeleton from "../../components/ui/Skeleton";
import { formatCalendarValue, valueToCalendarParts } from "../../components/ui/dateUtils";
import { deleteService, listServices } from "../../content/servicesApi";
import { localizedPath } from "../../lib/localizedPath";
import EditorPage from "../components/editor/EditorPage";
import { serviceMessages } from "./serviceMessages";

export function ServiceListSkeleton({ m, dir }) {
  return <EditorPage title={m.title} description={m.description} actions={<Skeleton className="h-10 w-28" />}>
    <FilterBar dir={dir} label={m.search}><Skeleton className="h-10 min-w-0 flex-1" /></FilterBar>
    <DataTable columns={[{ header: m.title, accessorKey: "title", meta: { loadingVariant: "imageTitle" } }, { header: m.created, accessorKey: "created_at" }, { header: m.status, accessorKey: "status" }, { header: m.actions, accessorKey: "actions", meta: { align: "end", loadingVariant: "actions" } }]} data={[]} dir={dir} isLoading loadingLabel={m.loading} tableLabel={m.title} />
    <div className="mt-5 flex items-center justify-between gap-3" dir={dir}><Skeleton className="h-4 w-28" /><div className="ms-auto flex gap-2"><Skeleton className="size-9" /><Skeleton className="size-9" /></div></div>
  </EditorPage>;
}

export default function ServiceListPage({ locale }) {
  const m = serviceMessages[locale] ?? serviceMessages.en;
  const dir = locale === "en" ? "ltr" : "rtl";
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ data: [], meta: { last_page: 1, total: 0 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const load = useCallback(async (signal) => {
    setLoading(true); setError("");
    try { const data = await listServices({ search, page }, signal); if (!signal?.aborted) setResult(data); }
    catch (e) { if (!signal?.aborted) setError(getApiError(e).message || m.failed); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [search, page, m.failed]);
  useEffect(() => { const controller = new AbortController(); queueMicrotask(() => { if (!controller.signal.aborted) void load(controller.signal); }); return () => controller.abort(); }, [load]);
  async function remove() {
    setDeleting(true);
    try { await deleteService(selected.id); setSelected(null); toast.success(m.deleted); if (result.data.length === 1 && page > 1) setPage(page - 1); else await load(); }
    catch (e) { toast.error(getApiError(e).message || m.deleteFailed); }
    finally { setDeleting(false); }
  }
  const columns = [
    { id: "title", header: m.title, meta: { loadingVariant: "imageTitle" }, enableSorting: false, cell: ({ row }) => { const item = row.original; const Icon = serviceIcons[item.icon] || CircleHelp; return <Link className="flex items-center gap-3 font-bold text-brand-primary hover:underline" to={localizedPath(locale, `dashboard/services/${item.id}/edit`)}><Icon aria-hidden="true" className="size-6 shrink-0" />{item.translations?.[locale]?.title || m.missing}</Link>; } },
    { accessorKey: "created_at", header: m.created, enableSorting: false, cell: ({ row }) => { const date = row.original.created_at; const parts = date && valueToCalendarParts(date, locale, "date"); return parts ? <time dateTime={date}>{formatCalendarValue(parts, locale, "date")}</time> : "—"; } },
    { id: "status", header: m.status, enableSorting: false, cell: () => <Badge variant="success">{m.published}</Badge> },
    { id: "actions", header: m.actions, meta: { align: "end", loadingVariant: "actions" }, enableSorting: false, cell: ({ row }) => <div className="flex justify-end gap-2"><Link aria-label={m.edit} className="inline-flex size-9 items-center justify-center rounded-md border border-gray-200 text-brand-primary hover:bg-brand-secondary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary" to={localizedPath(locale, `dashboard/services/${row.original.id}/edit`)}><Pencil aria-hidden="true" className="size-4" /></Link><Button aria-label={m.delete} variant="unstyled" size="none" className="inline-flex size-9 items-center justify-center rounded-md border border-gray-200 text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary" onClick={() => setSelected(row.original)}><Trash2 aria-hidden="true" className="size-4" /></Button></div> },
  ];
  return <EditorPage title={m.title} description={m.description} actions={<Button onClick={() => navigate(localizedPath(locale, "dashboard/services/new"))}>{m.create}</Button>}>
    <FilterBar dir={dir} label={m.search}><SearchField className="min-w-0 flex-1" label={m.search} placeholder={m.search} clearLabel={m.clear} dir={dir} value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} onClear={() => { setSearch(""); setPage(1); }} /></FilterBar>
    <DataTable columns={columns} data={result.data || []} dir={dir} isLoading={loading} loadingLabel={m.loading} error={error} errorTitle={m.failed} errorMessage={error} onRetry={() => void load()} retryLabel={m.retry} emptyTitle={search ? m.noResults : m.empty} emptyMessage={search ? "" : m.emptyDescription} emptyAction={search ? undefined : <Button onClick={() => navigate(localizedPath(locale, "dashboard/services/new"))}>{m.create}</Button>} tableLabel={m.title} manualPagination />
    <Pagination dir={dir} previousLabel={m.previous} nextLabel={m.next} paginationLabel={m.page} pageIndex={page - 1} pageCount={result.meta?.last_page || 1} onPageChange={(index) => setPage(index + 1)} summary={`${m.page} ${page} ${m.of} ${result.meta?.last_page || 1} · ${result.meta?.total || 0}`} />
    <ConfirmationDialog open={!!selected} onOpenChange={(open) => { if (!open) setSelected(null); }} title={m.deleteTitle} description={m.deleteDescription} cancelLabel={m.cancel} confirmLabel={m.delete} confirmVariant="destructive" isPending={deleting} pendingLabel={m.deleting} onConfirm={() => void remove()} dir={dir} />
  </EditorPage>;
}
