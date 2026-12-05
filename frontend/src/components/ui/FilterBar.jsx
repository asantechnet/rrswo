import Badge from "./Badge";
import Button from "./Button";

/**
 * Layout and active-filter feedback only. Features retain their filter state,
 * filtering rules, and API query format.
 */
export default function FilterBar({
  activeFilterCount = 0,
  activeFiltersLabel,
  children,
  className,
  clearLabel,
  dir,
  label,
  onClear,
}) {
  const hasActiveFilters = activeFilterCount > 0;

  return (
    <section
      aria-label={label}
      className={`flex flex-col gap-3 rounded-lg border border-slate-300 bg-surface-muted p-3 sm:flex-row sm:flex-wrap sm:items-center ${className ?? ""}`}
      dir={dir}
    >
      <div className="flex min-w-0 flex-1 flex-row flex-wrap items-center gap-3">
        {children}
      </div>
      {hasActiveFilters && (
        <div className="flex items-center gap-2 self-end sm:self-auto">
          {activeFiltersLabel && (
            <Badge variant="secondary">
              {activeFilterCount} {activeFiltersLabel}
            </Badge>
          )}
          {onClear && (
            <Button onClick={onClear} size="sm" variant="outline">
              {clearLabel}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
