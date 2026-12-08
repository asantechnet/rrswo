import { pageBySlug, supportedLocales } from "../config/site";

export function parseLocalizedPath(pathname) {
  const segments = pathname.split("/").filter(Boolean);
  const locale = supportedLocales.includes(segments[0]) ? segments.shift() : "en";
  const slug = segments.join("/");
  const dashboardPath = segments[0] === "dashboard" ? segments.slice(1).join("/") : null;
  const activitySegments = slug.split("/");
  const blogSegments = slug.split("/");
  const jobSegments = slug.split("/");
  const activitySlug = activitySegments[0] === "activities" && activitySegments.length === 2
    ? activitySegments[1]
    : null;
  const activityCategorySlug = activitySegments[0] === "activities" && activitySegments[1] === "category" && activitySegments.length === 3
    ? activitySegments[2]
    : null;
  const blogSlug = blogSegments[0] === "blog" && blogSegments.length === 2
    ? blogSegments[1]
    : null;
  const jobSlug = jobSegments[0] === "jobs" && jobSegments.length === 2
    ? jobSegments[1]
    : null;

  return {
    locale,
    slug,
    dashboardPath,
    page: activitySlug || activityCategorySlug ? pageBySlug.activities : blogSlug ? pageBySlug.blog : jobSlug ? pageBySlug.jobs : pageBySlug[slug] ?? null,
    activitySlug,
    activityCategorySlug,
    blogSlug,
    jobSlug,
  };
}

export function localizedPath(locale, slug = "") {
  const suffix = slug ? `/${slug}` : "";

  return locale === "en" ? suffix || "/" : `/${locale}${suffix || "/"}`;
}
