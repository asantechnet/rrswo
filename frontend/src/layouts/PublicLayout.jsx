import { useEffect } from "react";
import Footer from "../components/layout/Footer";
import Header from "../components/layout/header/Header";
import { localeMetadata } from "../config/site";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

export default function PublicLayout({ locale, slug, children, hideChrome = false }) {
  const { i18n } = useTranslation();
  const { hash } = useLocation();

  useEffect(() => {
    const metadata = localeMetadata[locale];
    i18n.changeLanguage(locale);
    document.documentElement.lang = metadata.htmlLanguage;
    document.documentElement.dir = metadata.direction;
    document.documentElement.className = `locale-${locale}`;
  }, [i18n, locale]);

  useEffect(() => {
    if (hash === "#services" && !slug) document.getElementById("services")?.scrollIntoView();
    else if (!hash) window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [locale, slug, hash]);

  return (
    <div className={`locale-${locale} min-h-screen bg-surface`} dir={localeMetadata[locale].direction}>
      {!hideChrome && <Header locale={locale} slug={slug} />}
      {children}
      {!hideChrome && <Footer locale={locale} />}
    </div>
  );
}
