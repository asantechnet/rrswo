import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import RrswoLogo from "../components/brand/RrswoLogo";
import { localeMetadata } from "../config/site";

export default function AuthLayout({ children, locale, title }) {
  const { i18n } = useTranslation();

  useEffect(() => {
    const metadata = localeMetadata[locale];
    i18n.changeLanguage(locale);
    document.documentElement.lang = metadata.htmlLanguage;
    document.documentElement.dir = metadata.direction;
    document.documentElement.className = `locale-${locale}`;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [i18n, locale]);

  return (
    <main className={`locale-${locale} relative min-h-[100dvh] overflow-x-hidden bg-surface-muted px-4 py-5 sm:px-6 sm:py-8`} dir={localeMetadata[locale].direction}>
      <div aria-hidden="true" className="absolute -start-40 top-0 size-96 rounded-full bg-brand-secondary/12 blur-3xl" />
      <div aria-hidden="true" className="absolute -end-40 bottom-0 size-96 rounded-full bg-brand-primary/10 blur-3xl" />
      <div className="relative mx-auto flex min-h-[calc(100dvh-2.5rem)] max-w-6xl flex-col sm:min-h-[calc(100dvh-4rem)]">
        <div className="flex flex-1 items-center justify-center py-8 sm:py-12">
          <section className="w-full max-w-md rounded-xl border border-border bg-white p-6 shadow-card sm:p-8" aria-labelledby="auth-page-title">
            <div className="flex flex-col items-center text-center">
              <RrswoLogo className="h-12 max-w-40 w-auto sm:max-w-none lg:h-14" />
              <div className="mt-7">
                <h1 className="font-heading text-lg font-extrabold tracking-tight text-brand-primary sm:text-xl lg:text-2xl" id="auth-page-title">{title}</h1>
              </div>
            </div>
            <div className="mt-6">{children}</div>
          </section>
        </div>
      </div>
    </main>
  );
}
