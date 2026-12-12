import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { navigationItems } from "../../../config/site";
import { localizedPath } from "../../../lib/localizedPath";
import LanguageSwitcher from "./LanguageSwitcher";
import NavigationDropdown from "./NavigationDropdown";
import QuickContact from "./QuickContact";
import IconButton from "../../ui/IconButton";
import RrswoLogo from "../../brand/RrswoLogo";
import { useWebsiteOptions } from "../../../websiteOptions/websiteOptionsContext";
import { listPublicProgramCategories } from "../../../content/programApi";

export default function Header({ locale, slug }) {
  const { t } = useTranslation();
  const { websiteOptions } = useWebsiteOptions();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [programCategories, setProgramCategories] = useState([]);
  const hasSolidHeader = slug !== "" || isScrolled;

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 16);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, [slug]);

  useEffect(() => {
    let active = true;
    listPublicProgramCategories(locale).then((categories) => { if (active) setProgramCategories(categories); }).catch(() => { if (active) setProgramCategories([]); });
    return () => { active = false; };
  }, [locale]);

  const publicNavigation = navigationItems.map((item) => item.key === "activities" && programCategories.length ? {
    ...item,
    children: programCategories.slice(0, 5).map((category) => ({ key: `program-category-${category.id}`, slug: `activities/category/${category.slug}`, label: category.name })),
  } : item);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  const linkClass = (active) =>
    `relative rounded-md px-3 py-2 text-base font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary transition duration-200 before:absolute before:inset-x-3 before:bottom-1 before:h-0.5 before:origin-left before:scale-x-0 before:rounded-full before:bg-brand-secondary before:transition-transform before:duration-200 hover:-translate-y-0.5 hover:before:scale-x-100 lg:text-[1.0625rem] ${
      active
        ? hasSolidHeader
          ? "text-brand-primary before:scale-x-100"
          : "text-white before:scale-x-100"
        : hasSolidHeader
          ? "text-ink hover:text-brand-primary"
          : "text-white hover:text-white/80"
    }`;

  const isActiveSection = (item) =>
    item.children ? item.children.some((child) => slug === child.slug || slug.startsWith(`${child.slug}/`)) :
    slug === item.slug || (item.slug !== "" && slug.startsWith(`${item.slug}/`));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
        hasSolidHeader ? "bg-white shadow-[0_0.5rem_1.5rem_var(--brand-primary-shadow-09)]" : "bg-transparent shadow-none"
      }`}
    >
      <div className="relative mx-auto flex h-[4.75rem] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 lg:h-[5.5rem] lg:px-10 xl:px-6 2xl:px-0">
        <Link
          to={localizedPath(locale)}
          aria-label="RRSWO home"
          className="shrink-0"
        >
          <RrswoLogo
            className="h-10 w-auto transition-opacity duration-300 sm:h-11 lg:h-12"
            variant={hasSolidHeader ? "default" : "inverse"}
          />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden min-w-0 flex-1 items-center justify-center gap-1 xl:flex"
        >
          {publicNavigation.map((item) => item.children ? (
            <NavigationDropdown key={item.key} item={item} locale={locale} slug={slug} active={isActiveSection(item)} allowParentNavigation={item.key === "activities"} triggerClassName={`${linkClass(isActiveSection(item))} inline-flex items-center gap-1`} />
          ) : <Link key={item.key} to={localizedPath(locale, item.slug)} aria-current={isActiveSection(item) ? (slug === item.slug ? "page" : "location") : undefined} className={linkClass(item.key !== "home" && isActiveSection(item))}>{t(`navigation.${item.key}`)}</Link>)}

        </nav>

        <div className="hidden items-center gap-2 xl:flex">
          <QuickContact light={hasSolidHeader} />
          <LanguageSwitcher
            locale={locale}
            slug={slug}
            onNavigate={navigate}
            light={hasSolidHeader}
          />
          {websiteOptions.showDonateButton && <Link to={localizedPath(locale, "contact-us")} className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-md bg-brand-secondary px-4 text-sm font-bold text-white transition hover:bg-[var(--brand-secondary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">{t("donate")}</Link>}
        </div>

        <div className="flex items-center gap-1.5 xl:hidden">
          <LanguageSwitcher
            locale={locale}
            slug={slug}
            onNavigate={navigate}
            light={hasSolidHeader}
          />
          <QuickContact light={hasSolidHeader} />
          <IconButton
            aria-label={t("menu.open")}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(true)}
            className={`group grid size-11 cursor-pointer place-items-center rounded-md border transition-all duration-300 ease-out ${
              hasSolidHeader
                ? "border-brand-primary/15 text-brand-primary hover:border-brand-secondary hover:bg-brand-secondary/10"
                : "border-white/30 text-white hover:border-white hover:bg-white/10"
            }`}
            size="none"
            variant="unstyled"
          >
            <span
              className="flex w-5 flex-col items-end gap-1"
              aria-hidden="true"
            >
              <span className="h-0.5 w-5 rounded-full bg-current transition-all duration-300 ease-out group-hover:w-3" />
              <span className="h-0.5 w-3 rounded-full bg-current transition-all duration-300 ease-out group-hover:w-5" />
              <span className="h-0.5 w-5 rounded-full bg-current transition-all duration-300 ease-out group-hover:w-3" />
            </span>
          </IconButton>
        </div>
      </div>

      <div
        className={`fixed inset-0 z-40 bg-brand-primary/35 backdrop-blur-sm transition-opacity xl:hidden ${
          isMenuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setIsMenuOpen(false)}
      />
      <aside
        inert={!isMenuOpen}
        aria-label="Mobile navigation"
        className={`fixed inset-y-0 end-0 z-50 flex w-[min(22rem,88vw)] flex-col bg-white p-5 shadow-2xl transition-transform duration-300 xl:hidden ${
          isMenuOpen
            ? "translate-x-0"
            : "translate-x-full rtl:-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-border pb-4">
          <RrswoLogo className="h-10 w-auto" />
          <IconButton
            aria-label={t("menu.close")}
            onClick={() => setIsMenuOpen(false)}
            className="grid size-10 place-items-center rounded-md text-brand-primary hover:bg-brand-primary/5"
            size="none"
            variant="unstyled"
          >
            <X className="size-6" />
          </IconButton>
        </div>
        <nav
          className="ui-popover-scroll mt-5 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto"
          aria-label="Mobile primary navigation"
        >
          {publicNavigation.map((item) => item.children ? (
            <NavigationDropdown key={`${item.key}-${isMenuOpen}`} item={item} locale={locale} slug={slug} mobile active={isActiveSection(item)} allowParentNavigation={item.key === "activities"} onNavigate={() => setIsMenuOpen(false)} triggerClassName={`flex w-full items-center justify-between rounded-lg px-4 py-3 text-start text-base font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary transition ${isActiveSection(item) ? "bg-brand-primary text-white" : "text-ink hover:bg-brand-secondary/10"}`} />
          ) : <Link key={item.key} to={localizedPath(locale, item.slug)} aria-current={isActiveSection(item) ? (slug === item.slug ? "page" : "location") : undefined} onClick={() => setIsMenuOpen(false)} className={`rounded-lg px-4 py-3 text-base font-bold transition ${isActiveSection(item) ? "bg-brand-primary text-white" : "text-ink hover:bg-brand-secondary/10 hover:text-brand-primary"}`}>{t(`navigation.${item.key}`)}</Link>)}

          {websiteOptions.showDonateButton && <div className="mt-auto pt-5"><Link to={localizedPath(locale, "contact-us")} onClick={() => setIsMenuOpen(false)} className="block rounded-lg bg-brand-secondary px-4 py-3 text-center text-base font-bold text-white transition hover:bg-[var(--brand-secondary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">{t("donate")}</Link></div>}

        </nav>
      </aside>
    </header>
  );
}
