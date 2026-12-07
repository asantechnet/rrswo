import { useEffect, useRef } from "react";
import Button from "../../components/ui/Button";
import Checkbox from "../../components/ui/Checkbox";
import Skeleton from "../../components/ui/Skeleton";

export function MediaGridSkeleton({ count = 12 }) {
  return (
    <div className="grid grid-cols-3 gap-3 md:grid-cols-5 lg:grid-cols-4 xl:grid-cols-6">
      {Array.from({ length: count }, (_, index) => <Skeleton className="aspect-square" key={index} />)}
    </div>
  );
}

export function MediaGridLoadMore({ error, hasMore, isLoading, messages, onLoadMore }) {
  const sentinelRef = useRef(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || isLoading || error) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.unobserve(sentinel);
        onLoadMore();
      }
    }, { rootMargin: "240px" });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [error, hasMore, isLoading, onLoadMore]);

  if (!hasMore && !error) return null;

  return (
    <div className="mt-5" ref={sentinelRef}>
      {isLoading && <MediaGridSkeleton count={6} />}
      {error && (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-center text-sm text-amber-950">
          <p>{messages.loadMoreFailed ?? messages.uploadFailed}</p>
          <Button className="mt-3" onClick={onLoadMore} size="sm" type="button" variant="outline">
            {messages.retry}
          </Button>
        </div>
      )}
    </div>
  );
}

export default function MediaGrid({ items, messages, onSelect, selectedId, usable = () => true, bulkSelection, onToggleBulk, selectionDisabled = false }) {
  return (
    <div className="grid grid-cols-3 gap-3 md:grid-cols-5 lg:grid-cols-4 xl:grid-cols-6">
      {items.map((item) => {
        const isUsable = usable(item);
        const selected = selectedId === item.id;
        return (
          <div className="relative" key={item.id}>
          <button
            aria-label={`${messages.select}: ${item.filename}`}
            aria-pressed={selected}
            className={`group relative aspect-square w-full overflow-hidden rounded-md border bg-slate-200 p-2 text-start transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2 ${selected ? "border-brand-primary ring-2 ring-brand-secondary/45" : isUsable ? "border-border hover:border-brand-secondary" : "cursor-not-allowed border-border opacity-45"}`}
            disabled={!isUsable}
            onClick={() => onSelect(item)}
            type="button"
          >
            <img alt={item.filename} className="size-full object-contain" src={item.url} />
            {selected && <span className="absolute inset-x-2 bottom-2 truncate rounded bg-brand-primary px-2 py-1 text-xs font-bold text-white">{messages.selected}</span>}
          </button>
          {bulkSelection && (
            <label className="absolute start-2 top-2 flex size-7 cursor-pointer items-center justify-center rounded-md bg-white shadow-md focus-within:ring-2 focus-within:ring-brand-secondary">
              <Checkbox aria-label={`${messages.selectForDeletion}: ${item.filename}`} checked={bulkSelection.has(item.id)} className="cursor-pointer" disabled={selectionDisabled} onChange={() => onToggleBulk(item)} />
            </label>
          )}
          </div>
        );
      })}
    </div>
  );
}
