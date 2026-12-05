import { Construction } from "lucide-react";
import { useTranslation } from "react-i18next";
import { dashboardPlaceholderMessages } from "../dashboardPlaceholderMessages";
import { getDashboardItem } from "../dashboardNavigation";

export default function DashboardPlaceholderPage({ locale, path }) {
  const { t } = useTranslation();
  const item = getDashboardItem(path);
  const Icon = item.icon;

  return (
    <main className="flex min-h-[calc(100dvh-4.75rem)] items-center justify-center p-5 sm:p-8">
      <section className="w-full max-w-2xl border border-border bg-white p-6 shadow-card sm:p-9" aria-labelledby="dashboard-placeholder-title">
        <div className="flex size-12 items-center justify-center rounded-md bg-brand-secondary/12 text-brand-primary"><Icon aria-hidden="true" className="size-6" /></div>
        <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.14em] text-brand-secondary">{t("dashboard.shellOnly")}</p>
        <h1 className="mt-2 font-heading text-h3 font-extrabold tracking-tight text-brand-primary" id="dashboard-placeholder-title">{t(`dashboard.${item.key}`)}</h1>
        <div className="mt-7 border-s-4 border-brand-secondary bg-surface-muted px-5 py-4">
          <div className="flex gap-3"><Construction aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand-primary" /><div><p className="font-bold text-ink">{t("dashboard.notBuiltTitle")}</p><p className="mt-1 text-sm leading-6 text-muted">{dashboardPlaceholderMessages[locale] ?? dashboardPlaceholderMessages.en}</p></div></div>
        </div>
      </section>
    </main>
  );
}
