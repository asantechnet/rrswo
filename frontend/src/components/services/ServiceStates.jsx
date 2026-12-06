import Skeleton from "../ui/Skeleton";

export function ServiceSkeletons({ page = false, label }) {
  return Array.from({ length: 6 }, (_, index) => <div key={index} className={page ? "grid overflow-hidden rounded-xl border border-border bg-white lg:grid-cols-[8.5rem_1fr_0.85fr]" : "rounded-xl border border-border bg-white p-6 sm:p-7"}>
    {index === 0 && <span className="sr-only" role="status">{label}</span>}
    <div className={page ? "bg-brand-primary p-6" : ""}><Skeleton className="size-12" /></div>
    <div className={page ? "space-y-4 p-6 sm:p-8 lg:p-10" : "mt-7 space-y-3"}><Skeleton className="h-6 w-2/3" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-4/5" /></div>
    {page && <div className="space-y-4 bg-brand-secondary/10 p-6 sm:p-8 lg:p-10"><Skeleton className="h-4 w-24" /><Skeleton className="h-5 w-full" /></div>}
  </div>);
}

export function ServiceState({ error, retry, messages }) {
  return <div className="col-span-full rounded-xl border border-border bg-white p-8 text-center text-muted" role={error ? "alert" : "status"}>
    <p>{error ? messages.error : messages.empty}</p>
    {error && <button className="mt-3 font-bold text-brand-primary underline" type="button" onClick={retry}>{messages.retry}</button>}
  </div>;
}
