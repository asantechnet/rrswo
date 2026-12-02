import { useEffect, useRef, useState } from "react";
import ReactCountryFlag from "react-country-flag";
import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { localeMetadata, supportedLocales } from "../../../config/site";
import { localizedPath } from "../../../lib/localizedPath";

export default function LanguageSwitcher({ locale, slug, onNavigate, light = false }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function closeOnOutsideClick(event) {
      if (!menuRef.current?.contains(event.target)) setIsOpen(false);
    }

    function closeOnEscape(event) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const currentLanguage = {
    code: locale,
    label: t(`languages.${locale}`),
    flag: localeMetadata[locale].flag,
  };
  const triggerColor = light
    ? "border-brand-primary/15 bg-white text-ink hover:border-brand-secondary hover:bg-brand-secondary/5"
    : "border-white/30 bg-white/10 text-white hover:border-white hover:bg-white/20";

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label={t("languageMenu")}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className={`flex min-h-10 items-center gap-1.5 rounded-md border px-2 text-sm font-bold shadow-sm backdrop-blur-sm transition lg:min-h-11 lg:gap-2 lg:px-2.5 lg:text-base ${triggerColor}`}
      >
        <ReactCountryFlag
          countryCode={currentLanguage.flag}
          svg
          aria-label=""
          className="size-4 rounded-full object-cover lg:size-5"
        />
        <span>{currentLanguage.label}</span>
        <ChevronDown className={`size-3.5 transition-transform lg:size-4 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      <div
        role="menu"
        aria-label={t("languageMenu")}
        className={`absolute end-0 top-[calc(100%+0.65rem)] z-50 w-48 origin-top-right rounded-lg border border-border bg-white p-1.5 shadow-card transition duration-200 ${
          isOpen ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"
        }`}
      >
        {supportedLocales.map((language) => {
          const isCurrent = language === locale;
          return (
            <button
              key={language}
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                onNavigate(localizedPath(language, slug));
              }}
              className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-start text-sm font-semibold transition lg:gap-3 lg:py-3 lg:text-base ${
                isCurrent
                  ? "bg-brand-primary text-white"
                  : "text-ink hover:bg-brand-secondary/10 hover:text-brand-primary"
              }`}
            >
              <ReactCountryFlag
                countryCode={localeMetadata[language].flag}
                svg
                aria-label=""
                className="size-4 rounded-full object-cover lg:size-[1.125rem]"
              />
              <span className="flex-1">{t(`languages.${language}`)}</span>
              <span className={`text-[0.625rem] font-bold uppercase lg:text-xs ${isCurrent ? "text-white/75" : "text-muted"}`}>
                {language}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
