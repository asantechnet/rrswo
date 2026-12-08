import { useEffect, useState } from "react";
import { BookHeart, ChartColumn, Download, FileText } from "lucide-react";
import Button from "../components/ui/Button";
import Dialog from "../components/ui/Dialog";
import Skeleton from "../components/ui/Skeleton";
import { formatCalendarValue, valueToCalendarParts } from "../components/ui/dateUtils";
import { getPublicInformation, informationPdfUrl } from "../content/informationPageApi";
import { informationMessages } from "../content/informationMessages";

function ReportDates({ item, locale, messages }) {
  const format = (date) => formatCalendarValue(valueToCalendarParts(date, locale, "date"), locale, "date");
  if (!item.start_date && !item.end_date) return item.legacy_report_year ? <p className="mt-2 text-sm text-muted">{item.legacy_report_year}</p> : null;
  return <p className="mt-2 text-sm text-muted">{item.start_date && <>{messages.from} <time dateTime={item.start_date}>{format(item.start_date)}</time></>}{item.start_date && item.end_date && " "}{item.end_date && <>{messages.until} <time dateTime={item.end_date}>{format(item.end_date)}</time></>}</p>;
}

export default function InformationPage({ locale, page }) {
  const m = informationMessages[locale] ?? informationMessages.en;
  const PageIcon = page === "policies" ? FileText : page === "reports" ? ChartColumn : BookHeart;
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getPublicInformation(page, locale, controller.signal).then((data) => {
      if (!controller.signal.aborted) { setItems(data); setStatus("ready"); }
    }).catch(() => { if (!controller.signal.aborted) setStatus("error"); });
    return () => controller.abort();
  }, [locale, page, attempt]);

  const retry = () => { setStatus("loading"); setAttempt((current) => current + 1); };
  const storyGrid = "grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
  const contentLayout = page === "policies" || page === "reports" ? "grid gap-5 lg:grid-cols-2" : "space-y-4";

  return <main className="mx-auto mb-6 min-h-72 max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
    <header className="mx-auto max-w-3xl text-center">
      <p className="flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-brand-secondary"><PageIcon aria-hidden="true" className="size-5" />{m.publicEyebrow[page]}</p>
      <h1 className="mt-4 font-heading text-h2 font-extrabold leading-tight tracking-tight text-brand-primary">{m.publicTitle[page]}</h1>
    </header>
    <div className="mt-10 lg:mt-12">
      {status === "loading" && (page === "success-story" ? <div role="status" aria-label={m.loading} className={storyGrid}>{[0, 1, 2, 3].map((item) => <div key={item} className="overflow-hidden rounded-lg border border-border bg-white shadow-card"><Skeleton className="aspect-[4/3] w-full rounded-none" /><div className="p-4"><Skeleton className="h-5 w-3/4" /></div></div>)}</div> : <div role="status" aria-label={m.loading} className={contentLayout}>{[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-40 w-full" />)}</div>)}
      {status === "error" && <div role="alert" className="text-center"><p>{m.publicFailed}</p><Button className="mt-4" onClick={retry}>{m.retry}</Button></div>}
      {status === "ready" && !items.length && <p className="text-center text-muted">{m.publicEmpty}</p>}
      {status === "ready" && items.length > 0 && (page === "success-story" ? <div className={storyGrid}>{items.map((item) => <Dialog key={item.id} title={item.translation.caption} closeLabel={m.close} dir={locale === "en" ? "ltr" : "rtl"} size="wide" trigger={<button type="button" className="group overflow-hidden rounded-lg border border-border bg-white text-start shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><img className="aspect-[4/3] w-full object-cover object-top transition-transform duration-300 group-hover:scale-105" src={item.image} alt={item.translation.caption} /><span className="block p-4"><span className="line-clamp-2 block max-h-12 overflow-hidden font-bold leading-6 text-ink">{item.translation.caption}</span></span></button>}><img src={item.image} alt={item.translation.caption} className="max-h-[65dvh] w-full rounded-md object-contain" /></Dialog>)}</div> : <div className={contentLayout}>{items.map((item) => <article key={item.id} className="rounded-lg border border-border bg-white p-5 shadow-card sm:p-6"><div className={page === "reports" ? "flex flex-wrap items-center justify-between gap-4" : ""}><div><h2 className="font-heading text-lg font-bold text-brand-primary">{item.translation.title}</h2>{page === "reports" && <ReportDates item={item} locale={locale} messages={m} />}{item.translation.description && <p className="mt-3 whitespace-pre-wrap break-words leading-7 text-muted">{item.translation.description}</p>}</div>{item.has_pdf && <a href={informationPdfUrl(page, item.id)} className="mt-4 inline-flex items-center gap-2 rounded-md font-bold text-brand-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><Download aria-hidden="true" className="size-4" />{m.download}<span className="sr-only">: {item.translation.title}</span></a>}</div></article>)}</div>)}
    </div>
  </main>;
}
