export const supportedLocales = ["en", "fa", "ps"];

export const assetUrl = (path) => `${import.meta.env.BASE_URL}assets/${path}`;

export const localeMetadata = {
  en: { direction: "ltr", htmlLanguage: "en", flag: "US" },
  fa: { direction: "rtl", htmlLanguage: "fa", flag: "AF" },
  ps: { direction: "rtl", htmlLanguage: "ps", flag: "AF" },
};

export const navigationItems = [
  { key: "home", slug: "" },
  { key: "about", slug: "about-us" },
  { key: "services", slug: "services" },
  { key: "activities", slug: "activities" },
  { key: "blog", slug: "blog" },
  { key: "jobs", slug: "jobs" },
  { key: "contact", slug: "contact-us" },
];

export const pageBySlug = Object.fromEntries(
  navigationItems.map((item) => [item.slug, item]),
);
