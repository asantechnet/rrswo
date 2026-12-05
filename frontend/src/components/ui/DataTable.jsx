import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import {
  TableEmptyState,
  TableErrorState,
  TableLoadingState,
} from "./TableStates";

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
  emptyAction,
  emptyDescription,
  emptyMessage = "No records found.",
  emptyTitle = "No records yet",
  error,
  errorTitle = "Something went wrong",
  errorMessage = "Something went wrong while loading records.",
  getRowId,
  isLoading = false,
  loadingLabel = "Loading records",
  loadingRows = 5,
  manualPagination = false,
  manualSorting = false,
  mobileCards = true,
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
    getPaginationRowModel: manualPagination
      ? undefined
      : getPaginationRowModel(),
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
      className="ui-table-scroll overflow-x-auto rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2 lg:border lg:border-border lg:bg-white"
      dir={dir}
      tabIndex="0"
    >
      <table className={`w-full border-collapse text-start text-sm ${mobileCards ? "block lg:table lg:w-full lg:min-w-max" : "min-w-max"}`}>
        <thead
          className={`border-b border-border bg-white text-[0.6875rem] font-bold uppercase tracking-wide text-muted sm:text-sm ${mobileCards ? "hidden lg:table-header-group" : ""}`}
        >
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const canSort = header.column.getCanSort();
                const sortDirection = header.column.getIsSorted();
                const nextSortDirection = header.column.getNextSortingOrder();
                const SortIcon =
                  sortDirection === "asc"
                    ? ArrowUp
                    : sortDirection === "desc"
                      ? ArrowDown
                      : ArrowUpDown;
                const headerContent = header.isPlaceholder
                  ? null
                  : flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    );

                return (
                  <th
                    aria-sort={
                      sortDirection === "asc"
                        ? "ascending"
                        : sortDirection === "desc"
                          ? "descending"
                          : undefined
                    }
                    className={`whitespace-nowrap px-4 py-3.5 font-bold sm:px-5 ${header.column.columnDef.meta?.align === "end" ? "text-end" : "text-start"}`}
                    colSpan={header.colSpan}
                    key={header.id}
                    scope="col"
                  >
                    {canSort ? (
                      <button
                        aria-label={sortLabel({
                          columnLabel: getColumnLabel(header),
                          direction: nextSortDirection,
                        })}
                        className="inline-flex w-full items-center gap-2 text-start outline-none transition hover:text-brand-primary focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
                        onClick={header.column.getToggleSortingHandler()}
                        type="button"
                      >
                        {headerContent}
                        <SortIcon
                          aria-hidden="true"
                          className="size-3.5 shrink-0"
                        />
                      </button>
                    ) : (
                      headerContent
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody
          className={
            mobileCards
              ? `${isLoading || (!error && rows.length > 0) ? "grid gap-3 md:grid-cols-2" : "block"} lg:table-row-group lg:divide-y lg:divide-border`
              : "divide-y divide-border"
          }
        >
          {isLoading ? (
            <TableLoadingState
              columnCount={columnCount}
              columns={table.getAllLeafColumns()}
              label={loadingLabel}
              rows={loadingRows}
            />
          ) : error ? (
            <TableErrorState
              columnCount={columnCount}
              onRetry={onRetry}
              retryLabel={retryLabel}
              title={errorTitle}
            >
              {errorMessage}
            </TableErrorState>
          ) : rows.length === 0 ? (
            <TableEmptyState
              action={emptyAction}
              columnCount={columnCount}
              title={emptyTitle}
            >
              {emptyDescription ?? emptyMessage}
            </TableEmptyState>
          ) : (
            rows.map((row) => (
              <tr
                className={`transition-colors ${mobileCards ? "block min-w-0 rounded-md border border-border bg-white p-4 lg:table-row lg:rounded-none lg:border-0 lg:p-0 lg:odd:bg-white lg:even:bg-slate-50 lg:hover:bg-gray-50" : "odd:bg-white even:bg-slate-50 hover:bg-gray-50"}`}
                key={row.id}
              >
                {row.getVisibleCells().map((cell, index) => (
                  <td
                    className={`align-middle text-ink lg:whitespace-nowrap ${cell.column.columnDef.meta?.align === "end" ? "text-end" : "text-start"} ${mobileCards ? (index === 0 ? "block border-b border-border/65 pb-3 text-sm font-bold lg:table-cell lg:border-0 lg:px-5 lg:py-3.5 lg:font-normal" : "flex items-center justify-between gap-4 py-3 text-xs lg:table-cell lg:px-5 lg:py-3.5 lg:text-sm") : "whitespace-nowrap px-4 py-3.5 sm:px-5"}`}
                    data-label={getColumnLabel({ column: cell.column })}
                    key={cell.id}
                  >
                    {mobileCards && index > 0 && (
                      <span className="font-medium text-muted lg:hidden">
                        {getColumnLabel({ column: cell.column })}
                      </span>
                    )}
                    <span
                      className={
                        mobileCards && index > 0 ? (cell.column.columnDef.meta?.align === "end" ? "text-end lg:contents" : "text-start lg:contents") : ""
                      }
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </span>
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
