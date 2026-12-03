import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "./Button";

export default function Pagination({
  canNext,
  canPrevious,
  className,
  dir,
  nextLabel = "Next page",
  onPageChange,
  pageCount,
  pageIndex,
  paginationLabel = "Pagination",
  previousLabel = "Previous page",
  summary,
}) {
  const previousDisabled = canPrevious ?? pageIndex <= 0;
  const nextDisabled =
    canNext ?? (pageCount === undefined || pageIndex >= pageCount - 1);

  return (
    <nav
      aria-label={paginationLabel}
      className={`flex flex-wrap items-center justify-between gap-3 ${className ?? ""}`}
      dir={dir}
    >
      {summary && <p className="text-sm text-muted">{summary}</p>}
      <div className="flex items-center gap-2 ms-auto">
        <Button
          aria-label={previousLabel}
          disabled={previousDisabled}
          onClick={() => onPageChange?.(pageIndex - 1)}
          size="sm"
          startIcon={<ChevronLeft className="size-4 rtl:rotate-180" />}
          variant="outline"
        >
          {previousLabel}
        </Button>
        <Button
          aria-label={nextLabel}
          disabled={nextDisabled}
          endIcon={<ChevronRight className="size-4 rtl:rotate-180" />}
          onClick={() => onPageChange?.(pageIndex + 1)}
          size="sm"
          variant="outline"
        >
          {nextLabel}
        </Button>
      </div>
    </nav>
  );
}
