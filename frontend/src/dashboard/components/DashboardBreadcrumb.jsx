import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { localizedPath } from "../../lib/localizedPath";
import { dashboardNavigation } from "../dashboardNavigation";
import { blogMessages } from "../blog/blogMessages";
import { jobMessages } from "../pages/jobMessages";
import { programMessages } from "../programs/programMessages";
import { serviceMessages } from "../pages/serviceMessages";
import { informationMessages } from "../../content/informationMessages";

function navigationItemFor(path) {
  for (const item of dashboardNavigation) {
    if (item.path === path || item.key === path) return item;
  }

  return null;
}

function labelForSegment(segment, path, t) {
  const item = navigationItemFor(path) ?? navigationItemFor(segment);

  if (item) {
    return t(item.key === "profile" ? "dashboard.profile.title" : `dashboard.${item.key}`);
  }

  return segment
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function DashboardBreadcrumb({ locale, path = "" }) {
  const { t } = useTranslation();
  const segments = path.split("/").filter(Boolean);

  if (segments.length === 0) return null;

  const items = [
    {
      href: localizedPath(locale, "dashboard"),
      label: t("dashboard.dashboard"),
      key: "dashboard",
    },
    ...(["policies", "reports", "success-story"].includes(segments[0]) && (segments[1] === "new" || (segments.length === 3 && segments[2] === "edit")) ? [
      { href: localizedPath(locale, `dashboard/${segments[0]}`), label: informationMessages[locale][segments[0]], key: segments[0] },
      { label: segments[1] === "new" ? informationMessages[locale].add : informationMessages[locale].edit, key: "editor" },
    ] : segments[0] === "blog" && (segments[1] === "new" || (segments.length === 3 && segments[2] === "edit")) ? [
      { href: localizedPath(locale, "dashboard/blog"), label: t("dashboard.blog"), key: "blog" },
      { label: segments[1] === "new" ? blogMessages[locale].breadcrumbNew : blogMessages[locale].edit, key: "editor" },
    ] : segments[0] === "services" && (segments[1] === "new" || (segments.length === 3 && segments[2] === "edit")) ? [
      { href: localizedPath(locale, "dashboard/services"), label: t("dashboard.services"), key: "services" },
      { label: segments[1] === "new" ? serviceMessages[locale].create : serviceMessages[locale].edit, key: "editor" },
    ] : segments[0] === "jobs" && (segments[1] === "new" || (segments.length === 3 && segments[2] === "edit")) ? [
      { href: localizedPath(locale, "dashboard/jobs"), label: t("dashboard.jobs"), key: "jobs" },
      { label: segments[1] === "new" ? jobMessages[locale].create : jobMessages[locale].edit, key: "editor" },
    ] : segments[0] === "activities" && (segments[1] === "new" || (segments.length === 3 && segments[2] === "edit")) ? [
      { href: localizedPath(locale, "dashboard/activities"), label: t("dashboard.activities"), key: "activities" },
      { label: segments[1] === "new" ? programMessages[locale].create : programMessages[locale].edit, key: "editor" },
    ] : segments.map((segment, index) => {
      const segmentPath = segments.slice(0, index + 1).join("/");

      return {
        href: localizedPath(locale, `dashboard/${segmentPath}`),
        label: labelForSegment(segment, segmentPath, t),
        key: segmentPath,
      };
    })),
  ];

  return (
    <nav aria-label={t("dashboard.breadcrumb")} className="px-4 pt-4 text-[0.6875rem] sm:text-xs lg:px-6 lg:pt-6 lg:text-sm">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-slate-400">
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;

          return (
            <li className="flex min-w-0 items-center gap-x-1.5" key={item.key}>
              {index > 0 && <ChevronRight aria-hidden="true" className="size-3 shrink-0 text-slate-300 rtl:-scale-x-100" />}
              {isCurrent ? (
                <span aria-current="page" className="truncate font-medium text-muted">
                  {item.label}
                </span>
              ) : (
                <Link className="rounded-sm transition-colors hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary" to={item.href}>
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
