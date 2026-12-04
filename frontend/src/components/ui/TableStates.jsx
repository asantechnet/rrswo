import Button from "./Button";
import Skeleton from "./Skeleton";

function TableStateRow({ children, columnCount }) {
  return (
    <tr className="block sm:table-row">
      <td className="block px-4 py-10 text-center sm:table-cell sm:px-5 sm:py-14" colSpan={columnCount}>
        {children}
      </td>
    </tr>
  );
}

export function TableLoadingState({
  columnCount,
  label = "Loading",
  rows = 5,
}) {
  return Array.from({ length: rows }, (_, index) => (
    <tr className="mb-3 block rounded-md border border-border bg-white p-4 last:mb-0 sm:mb-0 sm:table-row sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0" key={`loading-row-${index}`}>
      {Array.from({ length: columnCount }, (_, columnIndex) => (
        <td className="block py-2.5 first:pt-0 last:pb-0 sm:table-cell sm:px-5 sm:py-3.5" key={`loading-cell-${columnIndex}`}>
          <Skeleton className={columnIndex === 0 ? "h-5 w-full max-w-48" : "h-4 w-full max-w-32"} />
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
