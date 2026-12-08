import { useId, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { localizedPath } from "../../../lib/localizedPath";

export default function NavigationDropdown({ item, locale, slug, mobile = false, active = false, triggerClassName = "", onNavigate, allowParentNavigation = false }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { hash } = useLocation();
  const contentId = useId();

  function closeOnBlur(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape" && open) {
      setOpen(false);
      event.currentTarget.querySelector("button")?.focus();
    }
  }

  return (
    <div
      className={mobile ? "min-w-0" : "relative"}
      onMouseEnter={mobile ? undefined : () => setOpen(true)}
      onMouseLeave={mobile ? undefined : () => setOpen(false)}
      onBlur={closeOnBlur}
      onKeyDown={handleKeyDown}
    >
      {allowParentNavigation ? <div className={triggerClassName}><Link to={localizedPath(locale, item.slug)} onClick={() => onNavigate?.()} className={mobile ? "min-w-0 flex-1" : ""}>{t(`navigation.${item.key}`)}</Link><button type="button" aria-label={t(`navigation.${item.key}`)} aria-controls={contentId} aria-expanded={open} onClick={() => setOpen((value) => !value)} className="grid size-5 shrink-0 place-items-center"><ChevronDown aria-hidden="true" className={`size-4 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} /></button></div> : <button type="button" aria-controls={contentId} aria-expanded={open} onClick={() => setOpen((value) => !value)} className={triggerClassName}>{t(`navigation.${item.key}`)}<ChevronDown aria-hidden="true" className={`size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} /></button>}
      <div
        id={contentId}
        aria-hidden={!open}
        inert={!open}
        className={mobile
          ? `grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`
          : `absolute start-0 top-full z-50 w-64 pt-3 transition-[opacity,transform,visibility] duration-200 ease-out motion-reduce:transition-none ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`}
      >
        <div className={mobile
          ? "min-h-0 overflow-hidden"
          : "overflow-hidden rounded-lg border border-brand-primary/10 bg-white p-2 text-ink shadow-[0_18px_45px_rgba(7,22,55,0.18)]"}>
          <div className={mobile ? "ms-4 my-2 space-y-1 border-s-2 border-brand-secondary/30 ps-3" : "space-y-1"}>
            {item.children.map((child) => (
              <Link
                key={child.key}
                to={`${localizedPath(locale, child.slug)}${child.hash ?? ""}`}
                aria-current={slug === child.slug && hash === (child.hash ?? "") ? "page" : undefined}
                onClick={() => { setOpen(false); onNavigate?.(); }}
                className={`group flex min-h-11 items-center justify-between gap-4 rounded-md px-3 py-2.5 text-start text-sm font-bold text-brand-primary transition-colors hover:bg-brand-secondary/10 focus-visible:bg-brand-secondary/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary ${active && slug === child.slug && hash === (child.hash ?? "") ? "bg-brand-secondary/10" : ""}`}
              >
                <span>{child.label ?? t(`navigation.${child.key}`)}</span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-brand-secondary transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 motion-reduce:transition-none" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
