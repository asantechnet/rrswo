import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { localeMetadata } from "../../config/site";
import DashboardDrawer from "../components/DashboardDrawer";
import DashboardBreadcrumb from "../components/DashboardBreadcrumb";
import DashboardFooter from "../components/DashboardFooter";
import DashboardSidebar from "../components/DashboardSidebar";
import DashboardTopBar from "../components/DashboardTopBar";

export default function DashboardLayout({ activePath, children, locale }) {
  const { i18n } = useTranslation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const metadata = localeMetadata[locale];
    i18n.changeLanguage(locale);
    document.documentElement.lang = metadata.htmlLanguage;
    document.documentElement.dir = metadata.direction;
    document.documentElement.className = `locale-${locale}`;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [activePath, i18n, locale]);

  return (
    <div className={`dashboard-shell locale-${locale} min-h-screen bg-surface-muted text-ink`} dir={localeMetadata[locale].direction}>
      <DashboardDrawer activePath={activePath} locale={locale} onOpenChange={setDrawerOpen} open={drawerOpen} />
      <DashboardSidebar activePath={activePath} className="fixed inset-y-0 start-0 z-30 hidden lg:flex" collapsed={sidebarCollapsed} locale={locale} />
      <div className={`flex min-h-screen flex-col transition-[margin] duration-200 motion-reduce:transition-none ${sidebarCollapsed ? "lg:ms-[4.875rem]" : "lg:ms-[12.375rem] xl:ms-[14.875rem]"}`}>
        <DashboardTopBar collapsed={sidebarCollapsed} locale={locale} onOpenMenu={() => setDrawerOpen(true)} onToggleSidebar={() => setSidebarCollapsed((value) => !value)} />
        <div className="flex-1">
          <DashboardBreadcrumb locale={locale} path={activePath} />
          {children}
        </div>
        <DashboardFooter locale={locale} />
      </div>
    </div>
  );
}
