import { useEffect, useRef, useState } from "react";
import ReactCountryFlag from "react-country-flag";
import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { localeMetadata, supportedLocales } from "../../../config/site";
import { localizedPath } from "../../../lib/localizedPath";
import Button from "../../ui/Button";

export default function LanguageSwitcher({ compact = false, locale, slug, onNavigate, light = false }) {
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
    : "border-white/30 bg-transparent text-white hover:border-white hover:bg-white/10";

  return (
    <div ref={menuRef} className="relative">
      <Button
        aria-label={t("languageMenu")}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className={`flex min-h-11 items-center gap-1.5 rounded-md border px-2 text-sm font-bold transition lg:min-h-10 lg:gap-2 lg:px-2.5 ${compact ? "lg:text-sm" : "lg:text-base"} ${triggerColor}`}
        size="none"
        variant="unstyled"
      >
        <ReactCountryFlag
          countryCode={currentLanguage.flag}
          svg
          aria-label=""
          className="size-6 rounded-full object-cover lg:size-5"
        />
        <span className="hidden lg:inline">{currentLanguage.label}</span>
        <ChevronDown className={`size-3.5 transition-transform lg:size-4 ${isOpen ? "rotate-180" : ""}`} />
      </Button>

      <div
        role="menu"
        aria-label={t("languageMenu")}
        className={`ui-popover absolute end-0 top-[calc(100%+0.65rem)] z-50 w-48 rounded-lg border border-border bg-white p-1.5 shadow-card ${
          isOpen ? "ui-popover--open" : "ui-popover--closed"
        }`}
      >
        {supportedLocales.map((language) => {
          const isCurrent = language === locale;
          return (
            <Button
              key={language}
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
              size="none"
              variant="unstyled"
            >
              <ReactCountryFlag
                countryCode={localeMetadata[language].flag}
                svg
                aria-label=""
                className="size-4 rounded-full object-cover lg:size-[1.125rem]"
              />
              <span className="flex-1">{t(`languages.${language}`)}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
