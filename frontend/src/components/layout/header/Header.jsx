import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { assetUrl, navigationItems } from "../../../config/site";
import { localizedPath } from "../../../lib/localizedPath";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Header({ locale, slug }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  const linkClass = (active) =>
    `relative rounded-md px-3 py-2 text-base font-bold transition duration-200 before:absolute before:inset-x-3 before:bottom-1 before:h-0.5 before:origin-left before:scale-x-0 before:rounded-full before:bg-brand-secondary before:transition-transform before:duration-200 hover:-translate-y-0.5 hover:before:scale-x-100 lg:text-[1.0625rem] ${
      active ? "text-brand-primary before:scale-x-100" : "text-ink hover:text-brand-primary"
    }`;

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-white shadow-[0_0.5rem_1.5rem_rgb(14_35_102_/_0.09)]">
      <div className="relative mx-auto flex h-[4.75rem] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 lg:h-[5.5rem] lg:px-10">
        <Link to={localizedPath(locale)} aria-label="RRSWO home" className="shrink-0">
          <img
            src={assetUrl("media/logo.png")}
            alt="RRSWO"
            className="h-10 w-auto drop-shadow-sm transition-opacity duration-300 sm:h-11 lg:h-12"
          />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex"
        >
          {navigationItems.map((item) => (
            <Link
              key={item.key}
              to={localizedPath(locale, item.slug)}
              aria-current={slug === item.slug ? "page" : undefined}
              className={linkClass(slug === item.slug)}
            >
              {t(`navigation.${item.key}`)}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:block">
          <LanguageSwitcher
            locale={locale}
            slug={slug}
            onNavigate={navigate}
            light
          />
        </div>

        <div className="flex items-center gap-1.5 lg:hidden">
          <LanguageSwitcher
            locale={locale}
            slug={slug}
            onNavigate={navigate}
            light
          />
          <button
            type="button"
            aria-label={t("menu.open")}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(true)}
            className="group grid size-11 place-items-center rounded-md border border-brand-primary/15 text-brand-primary transition hover:border-brand-secondary hover:bg-brand-secondary/10"
          >
            <span className="flex w-5 flex-col items-end gap-1" aria-hidden="true">
              <span className="h-0.5 w-5 rounded-full bg-current transition group-hover:w-3" />
              <span className="h-0.5 w-3 rounded-full bg-current transition group-hover:w-5" />
              <span className="h-0.5 w-5 rounded-full bg-current transition group-hover:w-3" />
            </span>
          </button>
        </div>
      </div>

      <div
        className={`fixed inset-0 z-40 bg-brand-primary/35 backdrop-blur-sm transition-opacity lg:hidden ${
          isMenuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setIsMenuOpen(false)}
      />
      <aside
        aria-label="Mobile navigation"
        className={`fixed inset-y-0 end-0 z-50 flex w-[min(22rem,88vw)] flex-col bg-white p-5 shadow-2xl transition-transform duration-300 lg:hidden ${
          isMenuOpen ? "translate-x-0" : "translate-x-full rtl:-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-border pb-4">
          <img src={assetUrl("media/logo.png")} alt="RRSWO" className="h-10 w-auto" />
          <button
            type="button"
            aria-label={t("menu.close")}
            onClick={() => setIsMenuOpen(false)}
            className="grid size-10 place-items-center rounded-md text-brand-primary hover:bg-brand-primary/5"
          >
            <X className="size-6" />
          </button>
        </div>
        <nav className="mt-5 flex flex-col gap-1" aria-label="Mobile primary navigation">
          {navigationItems.map((item) => (
            <Link
              key={item.key}
              to={localizedPath(locale, item.slug)}
              onClick={() => setIsMenuOpen(false)}
              className={`rounded-lg px-4 py-3 text-base font-bold transition ${
                slug === item.slug
                  ? "bg-brand-primary text-white"
                  : "text-ink hover:bg-brand-secondary/10 hover:text-brand-primary"
              }`}
            >
              {t(`navigation.${item.key}`)}
            </Link>
          ))}
        </nav>
      </aside>
    </header>
  );
}
