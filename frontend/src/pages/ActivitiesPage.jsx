import { ClipboardList } from "lucide-react";
import ActivityCard from "../components/activities/ActivityCard";
import { activities, activityPageContent } from "../content/activitiesContent";

export default function ActivitiesPage({ locale }) {
  const page = activityPageContent[locale] ?? activityPageContent.en;

  return (
    <main className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <header className="mx-auto max-w-3xl text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-brand-secondary"><ClipboardList aria-hidden="true" className="size-5" />{page.eyebrow}</p>
          <h1 className="mt-4 font-heading text-h2 font-extrabold leading-tight tracking-tight text-brand-primary">{page.title}</h1>
        </header>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-5">
          {activities.map((activity) => <ActivityCard activity={activity} key={activity.id} label={page.readMore} locale={locale} />)}
        </div>
      </div>
    </main>
  );
}
