import { useEffect } from "react";
import Footer from "../components/layout/Footer";
import Header from "../components/layout/header/Header";
import { localeMetadata } from "../config/site";
import { useTranslation } from "react-i18next";

export default function PublicLayout({ locale, slug, children }) {
  const { i18n } = useTranslation();

  useEffect(() => {
    const metadata = localeMetadata[locale];
    i18n.changeLanguage(locale);
    document.documentElement.lang = metadata.htmlLanguage;
    document.documentElement.dir = metadata.direction;
    document.documentElement.className = `locale-${locale}`;
  }, [i18n, locale]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [locale, slug]);

  return (
    <div className={`locale-${locale} min-h-screen bg-surface`} dir={localeMetadata[locale].direction}>
      <Header locale={locale} slug={slug} />
      {children}
      <Footer locale={locale} />
    </div>
  );
}
