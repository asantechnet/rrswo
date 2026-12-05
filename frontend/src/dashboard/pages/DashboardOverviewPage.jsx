import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  BriefcaseBusiness,
  ChevronLeft,
  FilePenLine,
  Inbox,
  Languages,
  Megaphone,
  Newspaper,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTranslation } from "react-i18next";
import Badge from "../../components/ui/Badge";
import Skeleton from "../../components/ui/Skeleton";
import { localizedPath } from "../../lib/localizedPath";
import { getOverviewSnapshot } from "../overview/overviewMockData";

const summaryIcons = {
  drafts: FilePenLine,
  openJobs: BriefcaseBusiness,
  publishedActivities: Megaphone,
  publishedBlogs: Newspaper,
};

const attentionIcons = {
  draftContent: FilePenLine,
  jobDeadline: BriefcaseBusiness,
  missingTranslation: Languages,
};

const statusVariants = {
  draft: "warning",
  open: "secondary",
  published: "success",
};

function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );

  useEffect(() => {
    const query = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!query) return undefined;
    const updatePreference = (event) => setReducedMotion(event.matches);
    query.addEventListener("change", updatePreference);
    return () => query.removeEventListener("change", updatePreference);
  }, []);

  return reducedMotion;
}

function dashboardPath(locale, path) {
  return localizedPath(locale, `dashboard/${path}`);
}

function formatDate(date, locale) {
  const formatLocale = locale === "en" ? "en-US" : `${locale}-AF-u-ca-persian`;
  return new Intl.DateTimeFormat(formatLocale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function PublishingTooltip({ active, label, payload }) {
  const { t } = useTranslation();

  if (!active || !payload?.length) return null;

  return (
    <div className="min-w-40 rounded-md border border-border bg-white px-3 py-2.5 text-sm shadow-card">
      <p className="font-bold text-ink">{label}</p>
      <dl className="mt-2 space-y-1.5 text-muted">
        {payload.map((entry) => (
          <div
            className="flex items-center justify-between gap-4"
            key={entry.dataKey}
          >
            <dt className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </dt>
            <dd className="font-bold text-ink">{entry.value}</dd>
          </div>
        ))}
      </dl>
      <span className="sr-only">
        {t("dashboard.overviewPage.chartTooltip")}
      </span>
    </div>
  );
}

export function DashboardOverviewLoading() {
  const { t } = useTranslation();

  return (
    <main aria-busy="true" className="space-y-5 p-4 lg:p-6">
      <span className="sr-only" role="status">
        {t("dashboard.overviewPage.loading")}
      </span>
      <div className="flex gap-4 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {Array.from({ length: 4 }, (_, index) => (
          <article
            className="min-h-28 w-[80%] shrink-0 rounded-md border border-border bg-white p-4 sm:w-[calc((100%-0.75rem)/2)] sm:p-5 lg:w-72 xl:w-auto xl:flex-1"
            key={index}
          >
            <div className="flex items-start justify-between gap-4">
              <Skeleton className="mt-0.5 h-4 w-24 sm:w-28" />
              <Skeleton className="size-10 shrink-0" />
            </div>
            <Skeleton className="mt-4 h-10 w-16" />
          </article>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(18rem,0.9fr)]">
        <section className="rounded-md border border-border bg-white p-4 sm:p-5 lg:p-6">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="mt-1 h-6 w-full max-w-md" />
          <Skeleton className="mt-5 h-64 sm:h-72" />
          <Skeleton className="mx-auto mt-3 h-4 w-52" />
          <div className="mt-4 border-t border-border pt-3">
            <Skeleton className="h-5 w-32" />
          </div>
        </section>
        <section className="rounded-md border border-border bg-white p-4 sm:p-5 lg:p-6">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="mt-1 h-6 w-full" />
          <div className="mt-4 divide-y divide-border border-y border-border">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                className="flex min-h-18 items-center gap-3 py-3"
                key={index}
              >
                <Skeleton className="size-9 shrink-0" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-5 w-full" />
                </div>
                <Skeleton className="size-4 shrink-0" />
              </div>
            ))}
          </div>
          <Skeleton className="mt-4 h-5 w-full" />
        </section>
      </div>
      <section className="rounded-md border border-border bg-white">
        <div className="border-b border-border px-4 py-4 sm:px-5">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="mt-1 h-6 w-full max-w-sm" />
        </div>
        <div className="divide-y divide-border">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_8rem_6.5rem_7.5rem] sm:items-center sm:gap-4 sm:px-5"
              key={index}
            >
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-5 w-24" />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

function OverviewState({ icon: Icon, message, role = "status", title }) {
  return (
    <main className="flex min-h-[calc(100dvh-4.75rem)] items-center justify-center p-5 sm:p-8">
      <section
        className="w-full max-w-md border border-border bg-white p-6 text-center shadow-card"
        role={role}
      >
        <span className="mx-auto grid size-11 place-items-center rounded-md bg-brand-secondary/10 text-brand-primary">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-extrabold text-brand-primary">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">{message}</p>
      </section>
    </main>
  );
}

function SummaryCards({ summaries }) {
  const { t } = useTranslation();

  return (
    <section
      aria-label={t("dashboard.overviewPage.contentSummary")}
      className="flex gap-4 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {summaries.map((summary) => {
        const Icon = summaryIcons[summary.id];
        return (
          <article
            className="min-h-28 w-[80%] shrink-0 rounded-md border border-border bg-white p-4 sm:w-[calc((100%-0.75rem)/2)] sm:p-5 lg:w-72 xl:w-auto xl:flex-1"
            key={summary.id}
          >
            <div className="flex items-start justify-between gap-4">
              <p className="max-w-36 text-sm font-bold leading-5 text-muted">
                {t(`dashboard.overviewPage.${summary.id}`)}
              </p>
              <span className="grid size-10 shrink-0 place-items-center rounded-md bg-brand-secondary/10 text-brand-primary">
                <Icon aria-hidden="true" className="size-5" />
              </span>
            </div>
            <p className="mt-4 font-heading text-[2.5rem] font-extrabold leading-none tracking-tight text-brand-primary">
              {summary.value}
            </p>
          </article>
        );
      })}
    </section>
  );
}

function PublishingLegend({ direction }) {
  const { t } = useTranslation();

  return (
    <ul
      className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-bold text-muted"
      dir={direction}
    >
      <li className="inline-flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-2.5 rounded-sm bg-brand-primary"
        />
        {t("dashboard.overviewPage.blogPosts")}
      </li>
      <li className="inline-flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-2.5 rounded-sm bg-brand-secondary"
        />
        {t("dashboard.overviewPage.activities")}
      </li>
    </ul>
  );
}

function PublishingChart({ data, direction }) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const chartData = data.map((item) => ({
    ...item,
    label: t(`dashboard.overviewPage.months.${item.id}`),
  }));
  const totals = data.reduce(
    (accumulator, item) => ({
      activities: accumulator.activities + item.activities,
      blogPosts: accumulator.blogPosts + item.blogPosts,
    }),
    { activities: 0, blogPosts: 0 },
  );

  return (
    <section
      aria-labelledby="publishing-activity-title"
      className="rounded-md border border-border bg-white p-4 sm:p-5 lg:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2
          className="font-heading text-lg font-extrabold tracking-tight text-brand-primary"
          id="publishing-activity-title"
        >
          {t("dashboard.overviewPage.publishingTitle")}
        </h2>
        <p className="text-xs leading-5 text-slate-400 sm:text-sm sm:leading-6">
          {t("dashboard.overviewPage.publishingDescription")}
        </p>
      </div>
      {chartData.length ? (
        <>
          <div className="mt-5 h-64 sm:h-72" dir={direction}>
            <ResponsiveContainer height="100%" width="100%">
              <BarChart
                data={chartData}
                margin={{ bottom: 0, left: 0, right: 0, top: 6 }}
              >
                <CartesianGrid
                  stroke="var(--border)"
                  strokeDasharray="2 5"
                  vertical={false}
                />
                <XAxis
                  axisLine={false}
                  dataKey="label"
                  reversed={direction === "rtl"}
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  orientation={direction === "rtl" ? "right" : "left"}
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                  tickLine={false}
                  width={28}
                />
                <Tooltip
                  content={<PublishingTooltip />}
                  cursor={{ fill: "rgba(96, 125, 232, 0.08)" }}
                />
                <Bar
                  animationDuration={reducedMotion ? 0 : 480}
                  dataKey="blogPosts"
                  fill="var(--brand-primary)"
                  name={t("dashboard.overviewPage.blogPosts")}
                  radius={[3, 3, 0, 0]}
                />
                <Bar
                  animationBegin={reducedMotion ? 0 : 100}
                  animationDuration={reducedMotion ? 0 : 480}
                  dataKey="activities"
                  fill="var(--brand-secondary)"
                  name={t("dashboard.overviewPage.activities")}
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <PublishingLegend direction={direction} />
          <p className="sr-only">
            {t("dashboard.overviewPage.chartSummary", totals)}
          </p>
          <details className="mt-4 border-t border-border pt-3">
            <summary className="cursor-pointer text-sm font-bold text-brand-primary outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2">
              {t("dashboard.overviewPage.dataTable")}
            </summary>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-80 text-start text-xs">
                <thead className="border-b border-border text-muted">
                  <tr>
                    <th className="px-2 py-2 font-bold">
                      {t("dashboard.overviewPage.month")}
                    </th>
                    <th className="px-2 py-2 text-end font-bold">
                      {t("dashboard.overviewPage.blogPosts")}
                    </th>
                    <th className="px-2 py-2 text-end font-bold">
                      {t("dashboard.overviewPage.activities")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {chartData.map((item) => (
                    <tr
                      className="border-b border-border/70 last:border-0"
                      key={item.id}
                    >
                      <th className="px-2 py-2 text-start font-semibold text-ink">
                        {item.label}
                      </th>
                      <td className="px-2 py-2 text-end">{item.blogPosts}</td>
                      <td className="px-2 py-2 text-end">{item.activities}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      ) : (
        <p className="mt-8 text-sm text-muted">
          {t("dashboard.overviewPage.noChartData")}
        </p>
      )}
    </section>
  );
}

function NeedsAttention({ items, locale }) {
  const { t } = useTranslation();

  return (
    <section
      aria-labelledby="needs-attention-title"
      className="rounded-md border border-border bg-white p-4 sm:p-5 lg:p-6"
    >
      <h2
        className="font-heading text-base font-extrabold tracking-tight text-slate-500 sm:text-lg"
        id="needs-attention-title"
      >
        {t("dashboard.overviewPage.needsAttention")}
      </h2>
      <p className="mt-1 text-xs leading-5 text-slate-400 sm:text-sm sm:leading-6">
        {t("dashboard.overviewPage.needsAttentionDescription")}
      </p>
      <ul className="mt-4 divide-y divide-border border-y border-border">
        {items.map((item) => {
          const Icon = attentionIcons[item.id];
          return (
            <li key={item.id}>
              <Link
                className="group flex min-h-18 items-center gap-3 py-3 outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
                to={dashboardPath(locale, item.path)}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-md bg-surface-muted text-brand-primary">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-ink transition-colors group-hover:text-brand-primary">
                    {t(`dashboard.overviewPage.${item.id}Title`)}
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-slate-400">
                    {t(`dashboard.overviewPage.${item.id}Context`, {
                      count: item.count,
                    })}
                  </span>
                </span>
                <ChevronLeft
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted transition-transform group-hover:-translate-x-0.5 rtl:rotate-180 rtl:group-hover:translate-x-0.5"
                />
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-xs leading-5 text-muted">
        {t("dashboard.overviewPage.placeholderLinkHint")}
      </p>
    </section>
  );
}

function RecentContent({ items, locale }) {
  const { t } = useTranslation();

  return (
    <section
      aria-labelledby="recent-content-title"
      className="rounded-md border border-border bg-white"
    >
      <div className="flex flex-col gap-1 border-b border-border px-4 py-4 sm:px-5">
        <h2
          className="font-heading text-lg font-extrabold tracking-tight text-brand-primary"
          id="recent-content-title"
        >
          {t("dashboard.overviewPage.recentContent")}
        </h2>
        <p className="text-xs leading-5 text-slate-400 sm:text-sm sm:leading-6">
          {t("dashboard.overviewPage.recentContentDescription")}
        </p>
      </div>
      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li
            className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_8rem_6.5rem_7.5rem] sm:items-center sm:gap-4 sm:px-5"
            key={item.id}
          >
            <Link
              className="min-w-0 text-sm font-bold text-ink underline decoration-brand-secondary/0 underline-offset-4 transition hover:text-brand-primary hover:decoration-brand-secondary focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
              to={dashboardPath(locale, item.path)}
            >
              {t(`dashboard.overviewPage.recent.${item.id}`)}
            </Link>
            <p className="flex items-center justify-between gap-3 text-xs text-muted sm:block">
              <span className="font-bold text-ink sm:sr-only">
                {t("dashboard.overviewPage.type")}
              </span>
              <span>{t(`dashboard.overviewPage.types.${item.type}`)}</span>
            </p>
            <p className="flex items-center justify-between gap-3 sm:block">
              <span className="text-xs font-bold text-ink sm:sr-only">
                {t("dashboard.overviewPage.status")}
              </span>
              <Badge variant={statusVariants[item.status]}>
                {t(`dashboard.overviewPage.statuses.${item.status}`)}
              </Badge>
            </p>
            <p className="flex items-center justify-between gap-3 text-xs text-muted sm:block">
              <span className="font-bold text-ink sm:sr-only">
                {t("dashboard.overviewPage.date")}
              </span>
              <time dateTime={item.date}>{formatDate(item.date, locale)}</time>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function DashboardOverviewPage({ locale }) {
  const { t } = useTranslation();
  const [isPreparingMockData, setIsPreparingMockData] = useState(true);
  const snapshot = isPreparingMockData
    ? { status: "loading" }
    : getOverviewSnapshot();

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsPreparingMockData(false), 320);
    return () => window.clearTimeout(timeout);
  }, []);

  if (snapshot.status === "loading") return <DashboardOverviewLoading />;
  if (snapshot.status === "empty")
    return (
      <OverviewState
        icon={Inbox}
        message={t("dashboard.overviewPage.emptyDescription")}
        title={t("dashboard.overviewPage.emptyTitle")}
      />
    );
  if (snapshot.status === "error")
    return (
      <OverviewState
        icon={AlertCircle}
        message={t("dashboard.overviewPage.errorDescription")}
        role="alert"
        title={t("dashboard.overviewPage.errorTitle")}
      />
    );

  const { data } = snapshot;

  return (
    <main className="space-y-5 p-4 lg:p-6">
      <SummaryCards summaries={data.summaries} />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(18rem,0.9fr)]">
        <PublishingChart
          data={data.publishing}
          direction={locale === "en" ? "ltr" : "rtl"}
        />
        <NeedsAttention items={data.attention} locale={locale} />
      </div>
      <RecentContent items={data.recentContent} locale={locale} />
    </main>
  );
}
