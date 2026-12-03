import Button from "./Button";
import Skeleton from "./Skeleton";

function TableStateRow({ children, columnCount }) {
  return (
    <tr>
      <td className="px-4 py-8 text-center sm:px-5" colSpan={columnCount}>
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
    <tr key={`loading-row-${index}`}>
      {Array.from({ length: columnCount }, (_, columnIndex) => (
        <td className="px-4 py-3.5 sm:px-5" key={`loading-cell-${columnIndex}`}>
          <Skeleton className="h-5 w-full max-w-48" />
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

export function TableEmptyState({ children, columnCount }) {
  return (
    <TableStateRow columnCount={columnCount}>
      <p className="text-sm text-muted" role="status">
        {children}
      </p>
    </TableStateRow>
  );
}

export function TableErrorState({
  children,
  columnCount,
  onRetry,
  retryLabel,
}) {
  return (
    <TableStateRow columnCount={columnCount}>
      <div className="flex flex-col items-center gap-3">
        <p className="text-sm text-red-700" role="alert">
          {children}
        </p>
        {onRetry && (
          <Button onClick={onRetry} size="sm" variant="outline">
            {retryLabel}
          </Button>
        )}
      </div>
    </TableStateRow>
  );
}
