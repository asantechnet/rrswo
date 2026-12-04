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
  const previousDisabled =
    canPrevious === undefined ? pageIndex <= 0 : !canPrevious;
  const nextDisabled =
    canNext === undefined
      ? pageCount === undefined || pageIndex >= pageCount - 1
      : !canNext;

  function goToPreviousPage() {
    if (!previousDisabled) onPageChange?.(Math.max(0, pageIndex - 1));
  }

  function goToNextPage() {
    if (!nextDisabled) {
      const finalPage = pageCount === undefined ? pageIndex + 1 : pageCount - 1;
      onPageChange?.(Math.min(finalPage, pageIndex + 1));
    }
  }

  return (
    <nav
      aria-label={paginationLabel}
      className={`mt-5 flex flex-wrap items-center justify-between gap-3 ${className ?? ""}`}
      dir={dir}
    >
      {summary && <p className="text-sm text-muted/75">{summary}</p>}
      <div className="flex items-center gap-2 ms-auto">
        <Button
          aria-label={previousLabel}
          disabled={previousDisabled}
          onClick={goToPreviousPage}
          size="sm"
          startIcon={<ChevronLeft className="size-4 rtl:rotate-180" />}
          variant="outline"
        >
          <span className="hidden sm:inline">{previousLabel}</span>
        </Button>
        <Button
          aria-label={nextLabel}
          disabled={nextDisabled}
          endIcon={<ChevronRight className="size-4 rtl:rotate-180" />}
          onClick={goToNextPage}
          size="sm"
          variant="outline"
        >
          <span className="hidden sm:inline">{nextLabel}</span>
        </Button>
      </div>
    </nav>
  );
}
