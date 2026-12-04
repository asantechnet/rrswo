import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import Badge from "../Badge";
import Button from "../Button";
import DataTable from "../DataTable";
import DropdownSelect from "../DropdownSelect";
import Field from "../Field";
import FilterBar from "../FilterBar";
import FilterPopover from "../FilterPopover";
import Pagination from "../Pagination";
import SearchField from "../SearchField";

const temporaryRecords = [
  {
    id: "sample-1",
    title: "Education programme",
    status: "Published",
    updatedAt: "2026-12-01",
  },
  {
    id: "sample-2",
    title: "Community health activity",
    status: "Draft",
    updatedAt: "2026-11-28",
  },
  {
    id: "sample-3",
    title: "Temporary job listing",
    status: "Published",
    updatedAt: "2026-11-21",
  },
  {
    id: "sample-4",
    title: "Social services article",
    status: "Archived",
    updatedAt: "2026-11-09",
  },
  {
    id: "sample-5",
    title: "Women rights update",
    status: "Draft",
    updatedAt: "2026-10-25",
  },
];

const statusVariants = {
  Archived: "neutral",
  Draft: "warning",
  Published: "success",
};

const statusOptions = [
  { label: "Published", value: "Published" },
  { label: "Draft", value: "Draft" },
  { label: "Archived", value: "Archived" },
];

const columns = [
  { accessorKey: "title", header: "Title" },
  {
    accessorKey: "status",
    cell: ({ getValue }) => (
      <Badge variant={statusVariants[getValue()] ?? "neutral"}>
        {getValue()}
      </Badge>
    ),
    header: "Status",
  },
  {
    accessorKey: "updatedAt",
    cell: ({ getValue }) =>
      new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
        new Date(getValue()),
      ),
    header: "Updated",
  },
];

function sortRecords(records, sorting) {
  const sort = sorting[0];
  if (!sort) return records;

  return [...records].sort((first, second) => {
    const result = String(first[sort.id]).localeCompare(
      String(second[sort.id]),
    );
    return sort.desc ? -result : result;
  });
}

/**
 * Temporary, un-routed fixture for manually checking the reusable table.
 * It is not a dashboard page and contains no production data.
 */
export default function TableFoundationExample() {
  const [mode, setMode] = useState("local");
  const [state, setState] = useState("ready");
  const [sorting, setSorting] = useState([]);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 2 });
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [draftStatus, setDraftStatus] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const isServerControlled = mode === "server";
  const filteredRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return temporaryRecords.filter((record) => (
      (!normalizedQuery || record.title.toLocaleLowerCase().includes(normalizedQuery))
      && (!status || record.status === status)
    ));
  }, [query, status]);
  const pageCount = Math.max(1, Math.ceil(filteredRecords.length / pagination.pageSize));
  const serverRows = useMemo(() => {
    const sorted = sortRecords(filteredRecords, sorting);
    const start = pagination.pageIndex * pagination.pageSize;
    return sorted.slice(start, start + pagination.pageSize);
  }, [filteredRecords, pagination, sorting]);
  const data =
    state === "empty" ? [] : isServerControlled ? serverRows : filteredRecords;

  function handleSortingChange(updater) {
    setSorting(updater);
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }

  function resetPagination() {
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }

  function handleFilterOpenChange(nextOpen) {
    if (nextOpen) setDraftStatus(status);
    setFilterOpen(nextOpen);
  }

  function clearFilters() {
    setQuery("");
    setStatus("");
    setDraftStatus("");
    resetPagination();
  }

  const activeFilterCount = Number(Boolean(query)) + Number(Boolean(status));

  return (
    <section
      className="space-y-4"
      aria-label="Temporary table foundation fixture"
    >
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => setMode("local")}
          size="sm"
          variant={mode === "local" ? "primary" : "outline"}
        >
          Local pagination
        </Button>
        <Button
          onClick={() => setMode("server")}
          size="sm"
          variant={mode === "server" ? "primary" : "outline"}
        >
          Server-controlled example
        </Button>
        <Button onClick={() => setState("loading")} size="sm" variant="outline">
          Loading state
        </Button>
        <Button onClick={() => setState("empty")} size="sm" variant="outline">
          Empty state
        </Button>
        <Button onClick={() => setState("error")} size="sm" variant="outline">
          Error state
        </Button>
        <Button onClick={() => setState("ready")} size="sm" variant="outline">
          Reset state
        </Button>
      </div>
      <FilterBar
        activeFilterCount={activeFilterCount}
        activeFiltersLabel="active"
        clearLabel="Clear all"
        label="Temporary table filters"
        onClear={clearFilters}
      >
        <SearchField
          className="min-w-0 flex-1"
          clearLabel="Clear search"
          label="Search temporary records"
          onChange={(event) => {
            setQuery(event.target.value);
            resetPagination();
          }}
          onClear={() => {
            setQuery("");
            resetPagination();
          }}
          placeholder="Search temporary records"
          value={query}
        />
        <FilterPopover
          activeFilterCount={Number(Boolean(status))}
          activeFiltersLabel="active"
          applyLabel="Apply filters"
          clearLabel="Clear status"
          onApply={() => {
            setStatus(draftStatus);
            resetPagination();
          }}
          onClear={() => setDraftStatus("")}
          onOpenChange={handleFilterOpenChange}
          open={filterOpen}
          title="Filter temporary records"
          trigger={<Button aria-label="Filter temporary records" className="px-2.5 sm:px-3" startIcon={<SlidersHorizontal aria-hidden="true" className="size-4" />} variant="outline"><span className="hidden sm:inline">Filters</span></Button>}
        >
          <Field label="Status">
            <DropdownSelect
              onValueChange={setDraftStatus}
              options={statusOptions}
              placeholder="All statuses"
              value={draftStatus}
            />
          </Field>
        </FilterPopover>
      </FilterBar>
      <DataTable
        columns={columns}
        data={data}
        emptyMessage="No temporary records match the current search or filter."
        error={state === "error"}
        errorMessage="The temporary fixture could not load its records."
        getRowId={(row) => row.id}
        isLoading={state === "loading"}
        manualPagination={isServerControlled}
        manualSorting={isServerControlled}
        onPaginationChange={setPagination}
        onRetry={() => setState("ready")}
        onSortingChange={handleSortingChange}
        pageCount={pageCount}
        pagination={pagination}
        retryLabel="Retry temporary data"
        sorting={sorting}
        tableLabel="Temporary table foundation fixture"
      />
      <Pagination
        canNext={pagination.pageIndex < pageCount - 1}
        canPrevious={pagination.pageIndex > 0}
        nextLabel="Next"
        onPageChange={(pageIndex) =>
          setPagination((current) => ({ ...current, pageIndex }))
        }
        pageCount={pageCount}
        pageIndex={pagination.pageIndex}
        paginationLabel="Temporary data pagination"
        previousLabel="Previous"
        summary={`Temporary page ${pagination.pageIndex + 1} of ${pageCount}`}
      />
    </section>
  );
}
