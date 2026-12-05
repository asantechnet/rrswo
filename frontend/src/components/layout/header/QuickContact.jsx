import { useEffect, useRef, useState } from "react";
import { Share2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { socialNetworks, useFooterSettings } from "../../../content/footerSettingsContext";
import IconButton from "../../ui/IconButton";

export default function QuickContact({ light = false }) {
  const { t } = useTranslation();
  const { settings, status } = useFooterSettings();
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef(null);

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!popoverRef.current?.contains(event.target)) setIsOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const buttonStyle = light
    ? "border-brand-primary/15 bg-white text-brand-primary hover:border-brand-secondary hover:bg-brand-secondary/5"
    : "border-white/30 bg-transparent text-white hover:border-white hover:bg-white/10";

  return (
    <div ref={popoverRef} className="relative">
      <IconButton
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={t("contact.quickAccess")}
        className={`grid size-11 cursor-pointer place-items-center rounded-md border transition-all duration-300 ease-out lg:size-10 ${buttonStyle}`}
        onClick={() => setIsOpen((open) => !open)}
        size="none"
        variant="unstyled"
      >
        <Share2 className={`size-5 transition-transform duration-300 ${isOpen ? "scale-90" : ""}`} aria-hidden="true" />
      </IconButton>

      <section
        aria-label={t("contact.quickAccess")}
        className={`ui-popover absolute end-0 top-[calc(100%+0.65rem)] z-50 w-56 rounded-lg border border-border bg-white p-3 shadow-card ${
          isOpen ? "ui-popover--open" : "ui-popover--closed"
        }`}
      >
        <p className="text-sm font-bold text-ink">{t("contact.quickAccess")}</p>
        <div className="mt-2 border-t border-border pt-2.5">
          <p className="text-xs font-semibold text-muted">{t("contact.ways.followSocial")}</p>
          <ul aria-busy={status === "loading"} className="mt-2.5 grid min-h-8 grid-cols-4 gap-1.5">
            {socialNetworks.filter(({ key }) => settings?.[key]).map(({ key, label, iconUrl }) => (
              <li key={label}>
                <a aria-label={label} className="group flex items-center justify-center rounded-full py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-secondary" href={settings[key]} target="_blank" rel="noopener noreferrer">
                  <span className="grid size-8 place-items-center rounded-full bg-brand-primary transition-all duration-300 group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:bg-brand-secondary">
                    <img alt="" className="size-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6" src={iconUrl} />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
