import Skeleton from "../ui/Skeleton";

export function ActivityCardSkeleton({ className = "" }) {
  return <div aria-hidden="true" className={`overflow-hidden rounded-lg border border-border bg-white ${className}`}><Skeleton className="aspect-[1.4] w-full" /><div className="space-y-4 p-5 sm:p-6"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-6 w-11/12" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-4/5" /><Skeleton className="h-4 w-24" /></div></div>;
}

export function ActivityDetailSkeleton({ label }) {
  return <main aria-busy="true" aria-label={label} className="bg-white px-5 pb-24 pt-12 sm:px-8 sm:pt-16 md:pb-[5.25rem] lg:pb-22 lg:pt-20"><div className="mx-auto max-w-7xl"><Skeleton className="aspect-[16/8] w-full rounded-lg sm:aspect-[16/7]" /><div className="mt-4 flex gap-2"><Skeleton className="h-9 w-24" /><Skeleton className="h-9 w-28" /><Skeleton className="h-9 w-32" /></div><div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16"><div className="space-y-5"><Skeleton className="h-10 w-3/4" /><Skeleton className="h-6 w-full" /><Skeleton className="h-6 w-11/12" /><Skeleton className="h-6 w-4/5" /></div><Skeleton className="h-56 w-full" /></div></div></main>;
}
