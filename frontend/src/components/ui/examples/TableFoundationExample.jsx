import { useMemo, useState } from "react";
import Badge from "../Badge";
import Button from "../Button";
import DataTable from "../DataTable";
import Pagination from "../Pagination";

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
  const isServerControlled = mode === "server";
  const pageCount = Math.ceil(temporaryRecords.length / pagination.pageSize);
  const serverRows = useMemo(() => {
    const sorted = sortRecords(temporaryRecords, sorting);
    const start = pagination.pageIndex * pagination.pageSize;
    return sorted.slice(start, start + pagination.pageSize);
  }, [pagination, sorting]);
  const data =
    state === "empty" ? [] : isServerControlled ? serverRows : temporaryRecords;

  function handleSortingChange(updater) {
    setSorting(updater);
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }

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
      <DataTable
        columns={columns}
        data={data}
        emptyMessage="The temporary fixture has no records."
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
