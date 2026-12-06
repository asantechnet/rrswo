import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import Tooltip from "../../../components/ui/Tooltip";
import { editorLanguageNames, editorLocales } from "./editorLocales";

/**
 * Renders every locale panel once and hides inactive panels instead of
 * unmounting them. This preserves native and React Hook Form field values when
 * the editor changes language, even when a module has custom field controls.
 */
export default function LocalizedEditorFields({
  children,
  className = "",
  defaultLocale = "en",
  description = "Choose a language to edit its translated fields.",
  locales,
  tabLabel = "Editing language",
  errorLocales = [],
  errorLabel = "This language has errors",
  dir,
  title,
  showTabLabel = true,
}) {
  const [activeLocale, setActiveLocale] = useState(defaultLocale);
  const instanceId = useId().replace(/:/g, "");
  const { i18n } = useTranslation();
  const names = editorLanguageNames[i18n.resolvedLanguage] ?? editorLanguageNames.en;
  const displayedLocales = locales ?? editorLocales.map((locale, index) => ({ ...locale, label: names[index] }));

  return (
    <section
      className={`w-full min-w-0 max-w-full rounded-lg border border-border bg-white p-4 shadow-card sm:p-6 ${className}`}
      dir={dir}
    >
      <div className="border-b border-border pb-4">
        {title && <h2 className={`${showTabLabel ? "mb-4" : ""} font-heading text-base font-extrabold text-ink`}>{title}</h2>}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {showTabLabel && (title ? (
              <p className="font-heading text-base font-extrabold text-ink">{tabLabel}</p>
            ) : (
              <h2 className="font-heading text-base font-extrabold text-ink">{tabLabel}</h2>
            ))}
            {description && (
              <p className="mt-1 text-xs leading-5 text-slate-400">{description}</p>
            )}
          </div>
          <span className="text-xs font-bold uppercase tracking-wide text-brand-primary">
            {displayedLocales.find((locale) => locale.code === activeLocale)?.label}
          </span>
        </div>
        <div
          aria-label={tabLabel}
          className="mt-4 grid w-full max-w-full grid-cols-3 rounded-md border border-border bg-surface-muted p-1"
          role="tablist"
        >
          {displayedLocales.map((locale) => {
            const isActive = activeLocale === locale.code;
            const tabId = `${instanceId}-${locale.code}-tab`;
            const panelId = `${instanceId}-${locale.code}-panel`;
            return (
              <Tooltip key={locale.code} content={errorLocales.includes(locale.code) ? errorLabel : null}>
              <button
                aria-controls={panelId}
                aria-selected={isActive}
                className={`min-h-10 rounded-sm px-2 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2 ${isActive ? "bg-brand-primary text-white shadow-sm" : "text-muted hover:bg-white hover:text-ink"}`}
                id={tabId}
                onClick={() => setActiveLocale(locale.code)}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
                    return;
                  event.preventDefault();
                  const currentIndex = displayedLocales.findIndex(
                    (item) => item.code === locale.code,
                  );
                  const offset = (event.key === "ArrowRight" ? 1 : -1) * (dir === "rtl" ? -1 : 1);
                  const nextIndex =
                    (currentIndex + offset + displayedLocales.length) % displayedLocales.length;
                  setActiveLocale(displayedLocales[nextIndex].code);
                  document
                    .getElementById(
                      `${instanceId}-${displayedLocales[nextIndex].code}-tab`,
                    )
                    ?.focus();
                }}
                role="tab"
                tabIndex={isActive ? 0 : -1}
                type="button"
              >
                {locale.label}
                {errorLocales.includes(locale.code) && <span className="ms-1" aria-label={errorLabel}>!</span>}
              </button>
              </Tooltip>
            );
          })}
        </div>
      </div>

      {displayedLocales.map((locale) => {
        const isActive = activeLocale === locale.code;
        const tabId = `${instanceId}-${locale.code}-tab`;
        const panelId = `${instanceId}-${locale.code}-panel`;
        return (
          <div
            aria-labelledby={tabId}
            className="w-full min-w-0 max-w-full pt-5"
            dir={locale.direction}
            hidden={!isActive}
            id={panelId}
            key={locale.code}
            lang={locale.language ?? locale.code}
            role="tabpanel"
          >
            {children({
              direction: locale.direction,
              isActive,
              locale: locale.code,
            })}
          </div>
        );
      })}
    </section>
  );
}
