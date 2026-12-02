import { pageBySlug, supportedLocales } from "../config/site";

export function parseLocalizedPath(pathname) {
  const segments = pathname.split("/").filter(Boolean);
  const locale = supportedLocales.includes(segments[0]) ? segments.shift() : "en";
  const slug = segments.join("/");

  return {
    locale,
    slug,
    page: pageBySlug[slug] ?? null,
  };
}

export function localizedPath(locale, slug = "") {
  const suffix = slug ? `/${slug}` : "";

  return locale === "en" ? suffix || "/" : `/${locale}${suffix || "/"}`;
}
