import { ClipboardList } from "lucide-react";
import { useEffect, useState } from "react";
import ActivityCard from "../components/activities/ActivityCard";
import { ActivityCardSkeleton } from "../components/activities/ActivityLoading";
import Button from "../components/ui/Button";
import { activityPageContent } from "../content/activitiesContent";
import { listPublicPrograms, mapProgram } from "../content/programApi";

const messages = {
  en: { loading: "Loading programs", empty: "There are no programs available in this language.", error: "Programs could not be loaded.", retry: "Try again" },
  fa: { loading: "در حال بارگذاری برنامه‌ها", empty: "در حال حاضر برنامه‌ای به این زبان موجود نیست.", error: "بارگذاری برنامه‌ها ممکن نشد.", retry: "تلاش دوباره" },
  ps: { loading: "پروګرامونه باریږي", empty: "اوس مهال په دې ژبه پروګرام نشته.", error: "پروګرامونه بار نه شول.", retry: "بیا هڅه وکړئ" },
};

export default function ActivitiesPage({ locale }) {
  const page = activityPageContent[locale] ?? activityPageContent.en;
  const m = messages[locale] ?? messages.en;
  const [state, setState] = useState({ loading: true, items: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) setState({ loading: true, items: [] }); });
    listPublicPrograms({ locale, per_page: 50 }).then((result) => {
      if (active) setState({ loading: false, items: result.data.map((program) => mapProgram(program, locale)) });
    }).catch(() => {
      if (active) setState({ loading: false, items: [], error: true });
    });
    return () => { active = false; };
  }, [attempt, locale]);

  return (
    <main className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <header className="mx-auto max-w-3xl text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-brand-secondary"><ClipboardList aria-hidden="true" className="size-5" />{page.eyebrow}</p>
          <h1 className="mt-4 font-heading text-h2 font-extrabold leading-tight tracking-tight text-brand-primary">{page.title}</h1>
        </header>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-5">
          {state.loading ? Array.from({ length: 6 }, (_, index) => <ActivityCardSkeleton key={index} />) : state.items.map((activity) => <ActivityCard activity={activity} key={activity.id} label={page.readMore} locale={locale} />)}
        </div>
        {state.loading && <p className="sr-only" role="status">{m.loading}</p>}
        {!state.loading && state.error && <div className="mt-8 text-center" role="alert"><p>{m.error}</p><Button className="mt-4" onClick={() => setAttempt((current) => current + 1)}>{m.retry}</Button></div>}
        {!state.loading && !state.error && state.items.length === 0 && <p className="mt-8 text-center text-muted" role="status">{m.empty}</p>}
      </div>
    </main>
  );
}
