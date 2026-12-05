import Skeleton from "../ui/Skeleton";

export function BlogCardSkeleton({ className = "" }) {
  return <div aria-hidden="true" className={className}><Skeleton className="aspect-[1.55] w-full rounded-lg" /><div className="space-y-3 px-3 pb-3 pt-4"><Skeleton className="h-3 w-32" /><Skeleton className="h-6 w-11/12" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-4/5" /><div className="flex justify-between pt-5"><Skeleton className="h-4 w-24" /><Skeleton className="h-4 w-16" /></div></div></div>;
}

export function BlogDetailSkeleton({ label }) {
  return <main aria-label={label} aria-busy="true" className="bg-white pb-24 pt-12 sm:pt-16 lg:pb-28 lg:pt-20"><div className="mx-auto max-w-7xl px-5 sm:px-8"><Skeleton className="aspect-[16/9] w-full rounded-xl lg:aspect-[2.35]" /><div className="relative mx-4 -mt-10 space-y-5 rounded-lg border border-brand-primary/15 bg-white px-5 py-6 sm:-mt-16 sm:mx-auto sm:max-w-5xl sm:px-8"><Skeleton className="mx-auto h-4 w-28" /><Skeleton className="mx-auto h-8 w-3/4" /><div className="grid gap-4 sm:grid-cols-3">{[1,2,3].map((n) => <Skeleton key={n} className="mx-auto h-10 w-28" />)}</div></div><div className="mt-12 space-y-5">{[1,2,3,4].map((n) => <Skeleton key={n} className="h-6 w-full" />)}</div></div></main>;
}
