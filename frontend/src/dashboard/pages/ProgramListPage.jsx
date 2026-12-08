import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Image, Pencil, SlidersHorizontal, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getApiError } from "../../api/httpClient";
import {
  deleteProgram,
  listProgramCategories,
  listPrograms,
} from "../../content/programApi";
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
import { programCategoryMessages } from "../programs/programCategoryMessages";
import { programMessages } from "../programs/programMessages";

export default function ProgramListPage({ locale }) {
  const m = programMessages[locale] ?? programMessages.en;
  const cm = programCategoryMessages[locale] ?? programCategoryMessages.en;
  const dir = locale === "en" ? "ltr" : "rtl";
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("updated_at");
  const [pending, setPending] = useState({
    status: "",
    category: "",
    sort: "updated_at",
  });
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({
    data: [],
    meta: { last_page: 1, total: 0 },
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const data = await listPrograms({
        search,
        status: status || undefined,
        category_id: category || undefined,
        sort,
        page,
      });
      if (!signal?.aborted) setResult(data);
    } catch (loadError) {
      if (!signal?.aborted) setError(getApiError(loadError).message || m.failed);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [category, m.failed, page, search, sort, status]);

  useEffect(() => {
    const controller = new AbortController();
    queueMicrotask(() => {
      if (!controller.signal.aborted) void load(controller.signal);
    });
    return () => controller.abort();
  }, [load]);

  useEffect(() => {
    let active = true;
    listProgramCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch(() => {
        if (active) toast.error(m.failed);
      });
    return () => {
      active = false;
    };
  }, [m.failed]);

  async function remove() {
    setDeleting(true);
    try {
      await deleteProgram(selected.id);
      setSelected(null);
      toast.success(m.deleted);
      if (page > 1 && result.data.length === 1) setPage(page - 1);
      else await load();
    } catch (deleteError) {
      toast.error(getApiError(deleteError).message || m.deleteFailed);
    } finally {
      setDeleting(false);
    }
  }

  const columns = [
    {
      id: "title",
      header: m.titleField,
      meta: { loadingVariant: "imageTitle" },
      enableSorting: false,
      cell: ({ row }) => {
        const program = row.original;
        const title = program.translations?.[locale]?.title
          || program.translations?.en?.title
          || program.slug;
        const words = title.trim().split(/\s+/);
        const shortTitle = words.length > 7 ? `${words.slice(0, 7).join(" ")}…` : title;

        return (
          <Link
            aria-label={title}
            className="flex min-w-0 max-w-72 items-center gap-3 rounded font-bold text-brand-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
            to={localizedPath(locale, `dashboard/activities/${program.id}/edit`)}
          >
            {program.featured_media?.url ? (
              <img alt="" className="size-10 shrink-0 rounded border border-border object-cover" src={program.featured_media.url} />
            ) : (
              <span className="flex size-10 shrink-0 items-center justify-center rounded border border-border bg-surface-muted text-muted">
                <Image aria-hidden="true" className="size-4" />
              </span>
            )}
            <span className="min-w-0 truncate">{shortTitle}</span>
          </Link>
        );
      },
    },
    {
      id: "category",
      header: m.category,
      enableSorting: false,
      cell: ({ row }) => row.original.category?.names?.[locale]
        || row.original.category?.names?.en
        || cm.unavailable,
    },
    {
      id: "location",
      header: m.location,
      enableSorting: false,
      cell: ({ row }) => row.original.translations?.[locale]?.location
        || row.original.translations?.en?.location
        || "—",
    },
    {
      accessorKey: "status",
      header: m.status,
      enableSorting: false,
      cell: ({ row }) => (
        <Badge variant={row.original.status === "published" ? "success" : "warning"}>
          {m[row.original.status]}
        </Badge>
      ),
    },
    {
      accessorKey: "published_at",
      header: m.date,
      enableSorting: false,
      cell: ({ row }) => {
        const date = row.original.published_at;
        const parts = date && valueToCalendarParts(date, locale, "date");
        return parts ? <time dateTime={date}>{formatCalendarValue(parts, locale, "date")}</time> : "—";
      },
    },
    {
      id: "actions",
      header: m.actions,
      meta: { align: "end", loadingVariant: "actions" },
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex justify-end gap-2">
          <Tooltip content={m.edit}>
            <Link
              aria-label={m.edit}
              className="inline-flex size-8 items-center justify-center rounded-md border border-gray-200 text-brand-primary hover:bg-brand-secondary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary sm:size-9"
              to={localizedPath(locale, `dashboard/activities/${row.original.id}/edit`)}
            >
              <Pencil aria-hidden="true" className="size-3.5 sm:size-4" />
            </Link>
          </Tooltip>
          <Tooltip content={m.delete}>
            <Button
              aria-label={m.delete}
              className="inline-flex size-8 items-center justify-center rounded-md border border-gray-200 text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary sm:size-9"
              onClick={() => setSelected(row.original)}
              size="none"
              variant="unstyled"
            >
              <Trash2 aria-hidden="true" className="size-3.5 sm:size-4" />
            </Button>
          </Tooltip>
        </div>
      ),
    },
  ];

  const hasFilters = search || status || category;
  const clearFilters = () => {
    if (!status && !category && sort === "updated_at" && page === 1) void load();
    setPending({ status: "", category: "", sort: "updated_at" });
    setStatus("");
    setCategory("");
    setSort("updated_at");
    setPage(1);
    setFilterOpen(false);
  };

  return (
    <EditorPage
      actions={<Button onClick={() => navigate(localizedPath(locale, "dashboard/activities/new"))}>{m.create}</Button>}
      description={m.description}
      title={m.title}
    >
      <FilterBar dir={dir} label={m.filters}>
        <SearchField
          className="min-w-0 flex-1"
          clearLabel={m.clearSearch}
          dir={dir}
          label={m.search}
          maxLength={100}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          onClear={() => {
            setSearch("");
            setPage(1);
          }}
          placeholder={m.search}
          value={search}
        />
        <FilterPopover
          activeFilterCount={Number(!!status) + Number(!!category) + Number(sort !== "updated_at")}
          activeFiltersLabel={m.activeFilters}
          applyLabel={m.applyFilters}
          clearLabel={m.resetFilters}
          dir={dir}
          hideTitle
          onApply={() => {
            setStatus(pending.status);
            setCategory(pending.category);
            setSort(pending.sort);
            setPage(1);
          }}
          onClear={clearFilters}
          onOpenChange={(open) => {
            if (open) setPending({ status, category, sort });
            setFilterOpen(open);
          }}
          open={filterOpen}
          title={m.filters}
          trigger={<Button aria-label={m.filters} startIcon={<SlidersHorizontal className="size-4" />} variant="outline"><span className="hidden md:inline">{m.filters}</span></Button>}
        >
          <Field label={m.status}>
            <DropdownSelect
              dir={dir}
              onValueChange={(value) => setPending((current) => ({ ...current, status: value === "all" ? "" : value }))}
              options={[{ value: "all", label: m.all }, { value: "draft", label: m.draft }, { value: "published", label: m.published }]}
              value={pending.status || "all"}
            />
          </Field>
          <Field label={m.category}>
            <DropdownSelect
              dir={dir}
              onValueChange={(value) => setPending((current) => ({ ...current, category: value === "all" ? "" : value }))}
              options={[{ value: "all", label: m.all }, ...categories.map((item) => ({ value: String(item.id), label: item.names?.[locale] || item.names?.en }))]}
              value={pending.category || "all"}
            />
          </Field>
          <Field label={m.sort}>
            <DropdownSelect
              dir={dir}
              onValueChange={(value) => setPending((current) => ({ ...current, sort: value }))}
              options={[{ value: "updated_at", label: m.updated }, { value: "published_at", label: m.date }, { value: "title", label: m.titleField }]}
              value={pending.sort}
            />
          </Field>
        </FilterPopover>
      </FilterBar>
      <DataTable
        columns={columns}
        data={result.data || []}
        dir={dir}
        emptyAction={hasFilters ? undefined : <Button onClick={() => navigate(localizedPath(locale, "dashboard/activities/new"))}>{m.create}</Button>}
        emptyMessage={hasFilters ? m.noResultsDescription : m.emptyDescription}
        emptyTitle={hasFilters ? m.noResults : m.empty}
        error={error}
        errorMessage={error}
        errorTitle={m.failed}
        isLoading={loading}
        loadingLabel={m.loading}
        manualPagination
        onRetry={() => void load()}
        retryLabel={m.retry}
        tableLabel={m.title}
      />
      <Pagination
        dir={dir}
        nextLabel={m.next}
        onPageChange={(index) => setPage(index + 1)}
        pageCount={result.meta?.last_page || 1}
        pageIndex={page - 1}
        paginationLabel={m.page}
        previousLabel={m.previous}
        summary={`${m.page} ${page} / ${result.meta?.last_page || 1} · ${result.meta?.total || 0}`}
      />
      <ConfirmationDialog
        cancelLabel={m.cancel}
        confirmLabel={m.confirmDelete}
        confirmVariant="destructive"
        description={m.deleteDescription}
        dir={dir}
        isPending={deleting}
        onConfirm={() => void remove()}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        open={!!selected}
        pendingLabel={m.deleting}
        title={m.deleteTitle}
      />
    </EditorPage>
  );
}
