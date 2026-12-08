import { ChevronRight, Home } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { localizedPath } from "../../lib/localizedPath";
import { useWebsiteOptions } from "../../websiteOptions/websiteOptionsContext";
import { listPublicProgramCategories } from "../../content/programApi";

export default function Breadcrumb({ locale, page, detailTitle, detailCategory, categorySlug }) {
  const { t } = useTranslation();
  const { websiteOptions } = useWebsiteOptions();
  const [categoryName, setCategoryName] = useState("");
  useEffect(() => {
    if (!categorySlug) { queueMicrotask(() => setCategoryName("")); return undefined; }
    let active = true;
    listPublicProgramCategories(locale).then((categories) => {
      if (active) setCategoryName(categories.find((category) => category.slug === categorySlug)?.name ?? "");
    }).catch(() => { if (active) setCategoryName(""); });
    return () => { active = false; };
  }, [categorySlug, locale]);
  const homePath = localizedPath(locale);
  const pageTitle = categoryName || detailTitle || t(`navigation.${page.key}`);
  const breadcrumbTitle = detailCategory ?? pageTitle;
  const pagePath = localizedPath(locale, page.slug);

  return (
    <section
      aria-labelledby="breadcrumb-title"
      className="relative isolate mt-[4.75rem] flex min-h-40 items-center overflow-hidden px-5 py-7 sm:min-h-44 sm:px-8 sm:py-8 lg:mt-[5.5rem] lg:min-h-[15rem] lg:py-9"
    >
      <img
        src={websiteOptions.breadcrumbBackgroundUrl}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 -z-20 size-full object-cover object-center"
      />
      <div className="absolute inset-0 -z-10 bg-[#071637]/75" />
      <div className="mx-auto w-full max-w-7xl text-center text-white">
        <h1 id="breadcrumb-title" className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
          {pageTitle}
        </h1>
        <nav aria-label="Breadcrumb" className="mt-2.5 flex justify-center sm:mt-3">
          <ol className="flex flex-wrap items-center justify-center gap-2 text-sm font-semibold text-white/80 sm:text-base">
            <li>
              <Link to={homePath} className="inline-flex items-center gap-1.5 transition hover:text-white">
                <Home className="size-4" aria-hidden="true" />
                {t("navigation.home")}
              </Link>
            </li>
            {page.parent === "about" && <li className="inline-flex items-center gap-2"><ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" /><Link className="transition hover:text-white" to={localizedPath(locale, "about-us")}>{t("navigation.about")}</Link></li>}
            {detailTitle && <li className="inline-flex items-center gap-2"><ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" /><Link className="transition hover:text-white" to={pagePath}>{t(`navigation.${page.key}`)}</Link></li>}
            <li className="inline-flex items-center gap-2" aria-current="page">
              <ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" />
              <span className="text-white">{breadcrumbTitle}</span>
            </li>
          </ol>
        </nav>
      </div>
    </section>
  );
}
