export const supportedLocales = ["en", "fa", "ps"];

export const assetUrl = (path) => `${import.meta.env.BASE_URL}assets/${path}`;

export const localeMetadata = {
  en: { direction: "ltr", htmlLanguage: "en", flag: "US" },
  fa: { direction: "rtl", htmlLanguage: "fa", flag: "AF" },
  ps: { direction: "rtl", htmlLanguage: "ps", flag: "AF" },
};

export const navigationItems = [
  { key: "home", slug: "" },
  { key: "about", slug: "about-us", children: [{ key: "ourMission", slug: "about-us", hash: "#our-mission" }, { key: "ourVision", slug: "about-us", hash: "#our-vision" }, { key: "policies", slug: "policies", parent: "about" }, { key: "reports", slug: "reports", parent: "about" }, { key: "successStory", slug: "success-story", parent: "about" }] },
  { key: "activities", slug: "activities" },
  { key: "projects", slug: "projects", children: [{ key: "ongoingProjects", slug: "projects/ongoing" }, { key: "completedProjects", slug: "projects/completed" }] },
  { key: "blog", slug: "blog" },
  { key: "jobs", slug: "jobs" },
  { key: "contact", slug: "contact-us" },
];

export const pageBySlug = Object.fromEntries(
  navigationItems.flatMap((item) => item.children ? [...(item.key === "about" ? [[item.slug, item]] : []), ...item.children.filter((child) => !child.hash).map((child) => [child.slug, child])] : [[item.slug, item]]),
);
