import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { TableEmptyState, TableErrorState, TableLoadingState } from "./TableStates";

function defaultSortLabel({ columnLabel, direction }) {
  if (direction === "asc") return `Sort ${columnLabel} ascending`;
  if (direction === "desc") return `Sort ${columnLabel} descending`;
  return `Sort ${columnLabel}`;
}

function getColumnLabel(header) {
  const label = header.column.columnDef.header;
  return typeof label === "string" ? label : header.column.id;
}

export default function DataTable({
  columns,
  data,
  dir,
  emptyMessage = "No records found.",
  error,
  errorMessage = "Something went wrong while loading records.",
  getRowId,
  isLoading = false,
  loadingLabel = "Loading records",
  loadingRows = 5,
  manualPagination = false,
  manualSorting = false,
  onPaginationChange,
  onRetry,
  onSortingChange,
  pageCount,
  pagination,
  retryLabel = "Try again",
  sortLabel = defaultSortLabel,
  sorting,
  tableLabel = "Data table",
}) {
  // TanStack Table returns imperative table methods; React Compiler correctly
  // skips memoizing this hook, so this component owns the table instance.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    columns,
    data,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: manualPagination ? undefined : getPaginationRowModel(),
    getRowId,
    getSortedRowModel: manualSorting ? undefined : getSortedRowModel(),
    manualPagination,
    manualSorting,
    onPaginationChange,
    onSortingChange,
    pageCount,
    state: {
      ...(pagination ? { pagination } : {}),
      ...(sorting ? { sorting } : {}),
    },
  });
  const columnCount = table.getAllLeafColumns().length || 1;
  const rows = table.getRowModel().rows;

  return (
    <div
      aria-label={tableLabel}
      className="overflow-x-auto rounded-lg border border-border bg-white outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
      dir={dir}
      tabIndex="0"
    >
      <table className="min-w-[42rem] w-full border-collapse text-start text-sm">
        <thead className="border-b border-border bg-surface-muted text-xs font-bold uppercase tracking-wide text-muted">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const canSort = header.column.getCanSort();
                const sortDirection = header.column.getIsSorted();
                const nextSortDirection = header.column.getNextSortingOrder();
                const SortIcon = sortDirection === "asc" ? ArrowUp : sortDirection === "desc" ? ArrowDown : ArrowUpDown;
                const headerContent = header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext());

                return (
                  <th
                    aria-sort={sortDirection === "asc" ? "ascending" : sortDirection === "desc" ? "descending" : undefined}
                    className="px-4 py-3.5 font-bold sm:px-5"
                    colSpan={header.colSpan}
                    key={header.id}
                    scope="col"
                  >
                    {canSort ? (
                      <button
                        aria-label={sortLabel({ columnLabel: getColumnLabel(header), direction: nextSortDirection })}
                        className="inline-flex w-full items-center gap-2 text-start outline-none transition hover:text-brand-primary focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
                        onClick={header.column.getToggleSortingHandler()}
                        type="button"
                      >
                        {headerContent}
                        <SortIcon aria-hidden="true" className="size-3.5 shrink-0" />
                      </button>
                    ) : headerContent}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody className="divide-y divide-border">
          {isLoading ? (
            <TableLoadingState columnCount={columnCount} label={loadingLabel} rows={loadingRows} />
          ) : error ? (
            <TableErrorState columnCount={columnCount} onRetry={onRetry} retryLabel={retryLabel}>
              {errorMessage}
            </TableErrorState>
          ) : rows.length === 0 ? (
            <TableEmptyState columnCount={columnCount}>{emptyMessage}</TableEmptyState>
          ) : rows.map((row) => (
            <tr className="transition-colors hover:bg-surface-muted/70" key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td className="px-4 py-3.5 align-middle text-ink sm:px-5" key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
