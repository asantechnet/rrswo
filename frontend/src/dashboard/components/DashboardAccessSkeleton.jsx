import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import Skeleton from "../../components/ui/Skeleton";
import DataTable from "../../components/ui/DataTable";
import FilterBar from "../../components/ui/FilterBar";
import { localeMetadata } from "../../config/site";
import DashboardBreadcrumb from "./DashboardBreadcrumb";
import { DashboardOverviewLoading } from "../pages/DashboardOverviewPage";
import { AdministratorProfileLoading } from "../pages/AdministratorProfilePage";
import { EmailConfigurationLoading } from "../pages/EmailConfigurationPage";
import { BrandingSettingsLoading } from "../pages/BrandingSettingsPage";
import { WebsiteOptionsLoading } from "../pages/WebsiteOptionsPage";
import { BlogEditorSkeleton } from "../pages/BlogEditorPage";
import { JobEditorSkeleton } from "../pages/JobEditorPage";
import { ServiceEditorSkeleton } from "../pages/ServiceEditorPage";
import ProjectEditorPage from "../pages/ProjectEditorPage";
import ProjectListPage from "../pages/ProjectListPage";
import { ServiceListSkeleton } from "../pages/ServiceListPage";
import { InformationListSkeleton } from "../pages/InformationListPage";
import { InformationEditorSkeleton } from "../pages/InformationEditorPage";
import { serviceMessages } from "../pages/serviceMessages";
import { jobMessages } from "../pages/jobMessages";
import { AboutSettingsLoading } from "../pages/AboutSettingsPage";
import { HomeHeroLoading } from "../pages/HomeHeroSettingsPage";
import { FooterSettingsLoading } from "../pages/FooterSettingsPage";
import EditorPage from "./editor/EditorPage";
import { MediaGridSkeleton } from "../media/MediaGrid";
import { mediaMessages } from "../media/mediaMessages";
import { brandingMessages } from "../branding/brandingMessages";
import { websiteOptionsMessages } from "../websiteOptions/websiteOptionsMessages";
import { blogMessages } from "../blog/blogMessages";
import { programMessages } from "../programs/programMessages";

function DashboardPageLoading({ locale, path }) {
  const direction = localeMetadata[locale].direction;
  const blog = blogMessages[locale] ?? blogMessages.en;
  const program = programMessages[locale] ?? programMessages.en;
  if (path === "") return <DashboardOverviewLoading />;
  if (path === "profile") return <AdministratorProfileLoading />;
  if (path === "email-configuration") return <EmailConfigurationLoading locale={locale} />;
  if (path === "branding") return <BrandingSettingsLoading messages={brandingMessages[locale] ?? brandingMessages.en} />;
  if (path === "website-options") return <WebsiteOptionsLoading messages={websiteOptionsMessages[locale] ?? websiteOptionsMessages.en} />;
  if (path === "footer") return <FooterSettingsLoading locale={locale} />;
  if (path === "about") return <AboutSettingsLoading locale={locale} />;
  if (path === "home") return <HomeHeroLoading locale={locale} />;
  if (path === "projects/new" || /^projects\/\d+\/edit$/.test(path)) return <ProjectEditorPage locale={locale} id={path === "projects/new" ? undefined : path.split("/")[1]} isSkeleton />;
  if (path === "projects") return <ProjectListPage locale={locale} isSkeleton />;
  if (path === "services/new" || /^services\/\d+\/edit$/.test(path)) return <ServiceEditorSkeleton m={serviceMessages[locale] ?? serviceMessages.en} dir={direction} isNew={path === "services/new"} />;
  if (/^(policies|reports|success-story)$/.test(path)) return <InformationListSkeleton locale={locale} type={path} />;
  if (/^(policies|reports|success-story)\/(new|\d+\/edit)$/.test(path)) return <InformationEditorSkeleton locale={locale} type={path.split("/")[0]} isNew={path.endsWith("/new")} />;
  if (path === "services") return <ServiceListSkeleton m={serviceMessages[locale] ?? serviceMessages.en} dir={direction} />;
  if (path === "blog/new" || /^blog\/\d+\/edit$/.test(path)) return <BlogEditorSkeleton m={blog} dir={direction} isNew={path === "blog/new"} />;
  if (path === "jobs/new" || /^jobs\/\d+\/edit$/.test(path)) return <JobEditorSkeleton m={jobMessages[locale] ?? jobMessages.en} dir={direction} isNew={path === "jobs/new"} />;
  if (path === "activities") {
    return (
      <EditorPage title={program.title} description={program.description} actions={<Skeleton className="h-10 w-28" />}>
        <FilterBar dir={direction} label={program.filters}>
          <Skeleton className="h-10 min-w-0 flex-1" />
          <Skeleton className="h-10 w-10 md:w-24" />
        </FilterBar>
        <DataTable
          columns={[
            { header: program.titleField, accessorKey: "title", meta: { loadingVariant: "imageTitle" } },
            { header: program.category, accessorKey: "category" },
            { header: program.location, accessorKey: "location" },
            { header: program.status, accessorKey: "status" },
            { header: program.date, accessorKey: "date" },
            { header: program.actions, accessorKey: "actions", meta: { align: "end", loadingVariant: "actions" } },
          ]}
          data={[]}
          dir={direction}
          isLoading
          loadingLabel={program.loading}
          tableLabel={program.title}
        />
      </EditorPage>
    );
  }
  if (path === "blog") return <EditorPage title={blog.title} description={blog.description} actions={<Skeleton className="h-10 w-24" />}><FilterBar dir={direction} label={blog.filters}><Skeleton className="h-10 min-w-0 flex-1" /><Skeleton className="h-10 w-10 md:w-24" /></FilterBar><DataTable columns={[{ header:blog.title, accessorKey:"title", meta:{ loadingVariant:"imageTitle" } }, { header:blog.category, accessorKey:"category" }, { header:blog.status, accessorKey:"status" }, { header:blog.date, accessorKey:"date" }, { header:blog.actions, accessorKey:"actions", meta:{ align:"end", loadingVariant:"actions" } }]} data={[]} dir={direction} isLoading loadingLabel={blog.loadingPosts} tableLabel={blog.title} /></EditorPage>;
  if (path === "media") {
    const media = mediaMessages[locale] ?? mediaMessages.en;
    return <EditorPage title={media.title} description={media.description} actions={<Skeleton className="h-10 w-28" />}><div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]"><section className="order-2 rounded-lg border border-border bg-white p-4 sm:p-6 lg:order-1"><Skeleton className="mb-5 h-10 w-full" /><MediaGridSkeleton /></section><aside className="order-first h-52 rounded-lg border border-border bg-white p-4 lg:order-2"><Skeleton className="h-full w-full" /></aside></div></EditorPage>;
  }
  return <main aria-hidden="true" className="flex min-h-[calc(100dvh-4.75rem)] items-center justify-center p-5 sm:p-8"><div className="w-full max-w-2xl space-y-5 border border-border bg-white p-6 sm:p-9"><Skeleton className="size-12" /><Skeleton className="h-4 w-24" /><Skeleton className="h-9 w-48" /><Skeleton className="h-24 w-full" /></div></main>;
}

/** A dashboard-shaped session restoration state; it never resembles the login UI. */
export default function DashboardAccessSkeleton({ locale, path }) {
  const { i18n } = useTranslation();
  useEffect(() => {
    const metadata = localeMetadata[locale];
    void i18n.changeLanguage(locale);
    document.documentElement.lang = metadata.htmlLanguage;
    document.documentElement.dir = metadata.direction;
    document.documentElement.className = `locale-${locale}`;
  }, [i18n, locale]);
  return (
    <div
      aria-busy="true"
      className={`locale-${locale} min-h-screen bg-surface-muted text-ink`}
      dir={localeMetadata[locale].direction}
    >
      <aside aria-hidden="true" className="fixed inset-y-0 start-0 z-30 hidden w-[12.375rem] border-e border-border bg-white lg:flex lg:flex-col xl:w-[14.875rem]">
        <div className="flex h-[4.75rem] shrink-0 items-center border-b border-border px-5">
          <Skeleton className="h-9 w-32" />
        </div>
        <div className="flex-1 space-y-2 px-3 py-5">
          {Array.from({ length: 9 }, (_, index) => (
            <Skeleton className="h-10 w-full" key={index} />
          ))}
        </div>
      </aside>
      <div className="flex min-h-screen flex-col lg:ms-[12.375rem] xl:ms-[14.875rem]">
        <header aria-hidden="true" className="flex h-[4.75rem] shrink-0 items-center justify-between gap-3 border-b border-border bg-white px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Skeleton className="size-11 lg:hidden" />
            <Skeleton className="hidden size-10 lg:block" />
          </div>
          <div className="ms-auto flex items-center gap-2">
            <Skeleton className="size-11 md:h-10 md:w-24" />
            <Skeleton className="h-10 w-20" />
            <Skeleton className="size-10 rounded-full" />
          </div>
        </header>
        <div className="flex-1">
          <DashboardBreadcrumb locale={locale} path={path} />
          <DashboardPageLoading locale={locale} path={path} />
        </div>
        <footer aria-hidden="true" className="flex min-h-16 items-center justify-center border-t border-border bg-white px-4">
          <Skeleton className="h-4 w-40" />
        </footer>
      </div>
    </div>
  );
}
