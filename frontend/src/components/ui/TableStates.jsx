import Button from "./Button";
import Skeleton from "./Skeleton";

function TableStateRow({ children, columnCount }) {
  return (
    <tr className="block lg:table-row">
      <td className="block px-4 py-14 text-center lg:table-cell lg:px-5 lg:py-14" colSpan={columnCount}>
        {children}
      </td>
    </tr>
  );
}

export function TableLoadingState({
  columnCount,
  columns = [],
  label = "Loading",
  rows = 5,
}) {
  return Array.from({ length: rows }, (_, index) => (
    <tr className="block min-w-0 rounded-md border border-border bg-white p-4 lg:table-row lg:rounded-none lg:border-0 lg:p-0 lg:odd:bg-white lg:even:bg-slate-50" key={`loading-row-${index}`}>
      {Array.from({ length: columnCount }, (_, columnIndex) => (
        <td className={columnIndex === 0 ? "block border-b border-border/65 pb-3 lg:table-cell lg:border-0 lg:px-5 lg:py-3.5" : "flex items-center justify-between gap-4 py-3 lg:table-cell lg:px-5 lg:py-3.5"} key={`loading-cell-${columnIndex}`}>
          {columnIndex > 0 && <Skeleton className="h-4 w-16 lg:hidden" />}
          {columns[columnIndex]?.columnDef.meta?.loadingVariant === "imageTitle" ? <div className="flex items-center gap-3"><Skeleton className="size-10 shrink-0 rounded" /><Skeleton className="h-5 w-36 max-w-full" /></div> : columns[columnIndex]?.columnDef.meta?.loadingVariant === "actions" ? <div className="flex justify-end gap-2"><Skeleton className="size-8 sm:size-9" /><Skeleton className="size-8 sm:size-9" /></div> : <Skeleton className="h-4 w-24 max-w-full" />}
          {index === 0 && columnIndex === 0 && (
            <span className="sr-only" role="status">
              {label}
            </span>
          )}
        </td>
      ))}
    </tr>
  ));
}

export function TableEmptyState({ action, children, columnCount, title }) {
  return (
    <TableStateRow columnCount={columnCount}>
      <div className="mx-auto grid max-w-sm justify-items-center gap-2">
        <h3 className="font-heading text-base font-extrabold text-ink" role="status">{title}</h3>
        {children && <p className="text-sm leading-6 text-muted">{children}</p>}
        {action && <div className="pt-2">{action}</div>}
      </div>
    </TableStateRow>
  );
}

export function TableErrorState({
  children,
  columnCount,
  onRetry,
  retryLabel,
  title,
}) {
  return (
    <TableStateRow columnCount={columnCount}>
      <div className="mx-auto grid max-w-sm justify-items-center gap-2">
        <h3 className="font-heading text-base font-extrabold text-ink" role="alert">{title}</h3>
        {children && <p className="text-sm leading-6 text-muted">{children}</p>}
        {onRetry && (
          <Button className="mt-2" onClick={onRetry} size="sm" variant="outline">
            {retryLabel}
          </Button>
        )}
      </div>
    </TableStateRow>
  );
}
