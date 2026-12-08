import FooterSettingsProvider from "./content/FooterSettingsProvider";
import FooterSettingsPage from "./dashboard/pages/FooterSettingsPage";
import { createBrowserRouter, Navigate, RouterProvider, useLocation } from "react-router-dom";
import { UnsavedChangesProvider } from "./dashboard/components/editor/UnsavedChangesProvider";
import { Toaster } from "sonner";
import "./i18n";
import NavigationProgress from "./components/layout/NavigationProgress";
import AboutSection from "./components/home/AboutSection";
import ActivitiesCarousel from "./components/home/ActivitiesCarousel";
import BlogsCarousel from "./components/home/BlogsCarousel";
import CommunityBanner from "./components/home/CommunityBanner";
import ServicesSection from "./components/services/ServicesSection";
import Testimonial from "./components/testimonial/Testimonial";
import Breadcrumb from "./components/layout/Breadcrumb";
import Hero from "./components/home/Hero";
import PublicLayout from "./layouts/PublicLayout";
import { localizedPath, parseLocalizedPath } from "./lib/localizedPath";
import AboutPage from "./pages/AboutPage";
import ActivitiesPage from "./pages/ActivitiesPage";
import ActivityDetailPage from "./pages/ActivityDetailPage";
import BlogPage from "./pages/BlogPage";
import BlogPostPage from "./pages/BlogPostPage";
import ContentPage from "./pages/ContentPage";
import InformationPage from "./pages/InformationPage";
import InformationListPage from "./dashboard/pages/InformationListPage";
import InformationEditorPage from "./dashboard/pages/InformationEditorPage";
import NotFoundPage from "./pages/NotFoundPage";
import ContactPage from "./pages/ContactPage";
import JobDetailPage from "./pages/JobDetailPage";
import JobsPage from "./pages/JobsPage";
import DashboardLayout from "./dashboard/layouts/DashboardLayout";
import DashboardOverviewPage from "./dashboard/pages/DashboardOverviewPage";
import DashboardPlaceholderPage from "./dashboard/pages/DashboardPlaceholderPage";
import AdministratorProfilePage from "./dashboard/pages/AdministratorProfilePage";
import BrandingSettingsPage from "./dashboard/pages/BrandingSettingsPage";
import MediaLibraryPage from "./dashboard/pages/MediaLibraryPage";
import BlogListPage from "./dashboard/pages/BlogListPage";
import BlogEditorPage from "./dashboard/pages/BlogEditorPage";
import ProjectListPage from "./dashboard/pages/ProjectListPage";
import ProjectEditorPage from "./dashboard/pages/ProjectEditorPage";
import ProjectsPage from "./pages/ProjectsPage";
import ServiceListPage from "./dashboard/pages/ServiceListPage";
import ServiceEditorPage from "./dashboard/pages/ServiceEditorPage";
import JobListPage from "./dashboard/pages/JobListPage";
import JobEditorPage from "./dashboard/pages/JobEditorPage";
import ProgramListPage from "./dashboard/pages/ProgramListPage";
import ProgramEditorPage from "./dashboard/pages/ProgramEditorPage";
import SectionSettingsPage from "./dashboard/pages/SectionSettingsPage";
import EmailConfigurationPage from "./dashboard/pages/EmailConfigurationPage";
import AboutSettingsPage from "./dashboard/pages/AboutSettingsPage";
import HomeHeroSettingsPage from "./dashboard/pages/HomeHeroSettingsPage";
import { getAuthRoute } from "./auth/authRoutes";
import AuthPages from "./auth/AuthPages";
import { AuthProvider } from "./auth/AuthProvider";
import { DashboardAccess, LoginAccess } from "./auth/DashboardAccess";
import BrandingProvider from "./branding/BrandingProvider";
import WebsiteOptionsProvider from "./websiteOptions/WebsiteOptionsProvider";
import WebsiteOptionsPage from "./dashboard/pages/WebsiteOptionsPage";

function LocalizedSite() {
  const { pathname, search } = useLocation();
  const { locale, slug, page, activitySlug, activityCategorySlug, blogSlug, jobSlug, dashboardPath } =
    parseLocalizedPath(pathname);
  const authRoute = getAuthRoute(dashboardPath);

  if (authRoute) {
    const authPage = <AuthPages locale={locale} route={authRoute} />;

    return authRoute.page === "login"
      ? <LoginAccess locale={locale}>{authPage}</LoginAccess>
      : authPage;
  }

  if (dashboardPath !== null) {
    const legacyDashboardPath = {
      "settings/branding": "branding",
      "settings/footer": "footer",
    }[dashboardPath];

    if (legacyDashboardPath) {
      return <Navigate replace to={`${localizedPath(locale, `dashboard/${legacyDashboardPath}`)}${search}`} />;
    }

    return (
      <DashboardAccess locale={locale} path={dashboardPath}>
        <DashboardLayout activePath={dashboardPath} locale={locale}>
          {dashboardPath === "" ? (
            <DashboardOverviewPage locale={locale} />
          ) : dashboardPath === "profile" ? (
            <AdministratorProfilePage locale={locale} />
          ) : dashboardPath === "footer" ? (
            <FooterSettingsPage locale={locale} />
          ) : dashboardPath === "email-configuration" ? (
            <EmailConfigurationPage locale={locale} />
          ) : dashboardPath === "branding" ? (
            <BrandingSettingsPage locale={locale} />
          ) : dashboardPath === "website-options" ? (
            <WebsiteOptionsPage locale={locale} />
          ) : dashboardPath === "media" ? (
            <MediaLibraryPage locale={locale} />
          ) : dashboardPath === "testimonial" || dashboardPath === "banner" ? (
            <SectionSettingsPage key={dashboardPath} locale={locale} section={dashboardPath} />
          ) : dashboardPath === "about" ? (
            <AboutSettingsPage locale={locale} />
          ) : /^(policies|reports|success-story)$/.test(dashboardPath) ? (
            <InformationListPage key={dashboardPath} locale={locale} type={dashboardPath} />
          ) : /^(policies|reports|success-story)\/new$/.test(dashboardPath) ? (
            <InformationEditorPage key={dashboardPath} locale={locale} type={dashboardPath.split("/")[0]} />
          ) : /^(policies|reports|success-story)\/\d+\/edit$/.test(dashboardPath) ? (
            <InformationEditorPage key={dashboardPath} locale={locale} type={dashboardPath.split("/")[0]} id={dashboardPath.split("/")[1]} />
          ) : dashboardPath === "home" ? (
            <HomeHeroSettingsPage locale={locale} />
          ) : dashboardPath === "blog" ? (
            <BlogListPage locale={locale} />
          ) : dashboardPath === "projects" ? (
            <ProjectListPage locale={locale} />
          ) : dashboardPath === "activities" ? (
            <ProgramListPage locale={locale} />
          ) : dashboardPath === "activities/new" ? (
            <ProgramEditorPage locale={locale} />
          ) : /^activities\/\d+\/edit$/.test(dashboardPath) ? (
            <ProgramEditorPage locale={locale} id={dashboardPath.split("/")[1]} />
          ) : dashboardPath === "projects/new" ? (
            <ProjectEditorPage locale={locale} />
          ) : /^projects\/\d+\/edit$/.test(dashboardPath) ? (
            <ProjectEditorPage locale={locale} id={dashboardPath.split("/")[1]} />
          ) : dashboardPath === "services" ? (
            <ServiceListPage locale={locale} />
          ) : dashboardPath === "services/new" ? (
            <ServiceEditorPage locale={locale} />
          ) : /^services\/\d+\/edit$/.test(dashboardPath) ? (
            <ServiceEditorPage locale={locale} id={dashboardPath.split("/")[1]} />
          ) : dashboardPath === "blog/new" ? (
            <BlogEditorPage locale={locale} />
          ) : /^blog\/\d+\/edit$/.test(dashboardPath) ? (
            <BlogEditorPage locale={locale} id={dashboardPath.split("/")[1]} />
          ) : dashboardPath === "jobs" ? (
            <JobListPage locale={locale} />
          ) : dashboardPath === "jobs/new" ? (
            <JobEditorPage locale={locale} />
          ) : /^jobs\/\d+\/edit$/.test(dashboardPath) ? (
            <JobEditorPage locale={locale} id={dashboardPath.split("/")[1]} />
          ) : (
            <DashboardPlaceholderPage locale={locale} path={dashboardPath} />
          )}
        </DashboardLayout>
      </DashboardAccess>
    );
  }

  if (!page) {
    return (
      <PublicLayout locale={locale} slug={slug} hideChrome>
        <NotFoundPage locale={locale} />
      </PublicLayout>
    );
  }

  return (
    <PublicLayout locale={locale} slug={slug}>
      {page.key === "home" ? (
        <main>
          <Hero locale={locale} />
          <AboutSection locale={locale} />
          <ServicesSection key={`services:${locale}`} locale={locale} />
          <Testimonial locale={locale} />
          <ActivitiesCarousel locale={locale} />
          <CommunityBanner locale={locale} />
          <BlogsCarousel key={`blogs:${locale}`} locale={locale} />
        </main>
      ) : (
        <>
          {!blogSlug && !jobSlug && !activitySlug && <Breadcrumb categorySlug={activityCategorySlug} locale={locale} page={page} />}
          {activitySlug ? (
            <ActivityDetailPage key={`${locale}:${activitySlug}`} locale={locale} page={page} slug={activitySlug} />
          ) : blogSlug ? (
            <BlogPostPage key={`${locale}:${blogSlug}`} slug={blogSlug} locale={locale} page={page} />
          ) : jobSlug ? (
            <JobDetailPage key={`${locale}:${jobSlug}`} slug={jobSlug} locale={locale} page={page} />
          ) : page.key === "about" ? (
            <AboutPage locale={locale} />
          ) : page.key === "ongoingProjects" || page.key === "completedProjects" ? (
            <ProjectsPage key={`${locale}:${page.key}`} locale={locale} status={page.key === "ongoingProjects" ? "ongoing" : "completed"} />
          ) : ["policies", "reports", "successStory"].includes(page.key) ? (
            <InformationPage key={`${locale}:${page.slug}`} locale={locale} page={page.slug} />
          ) : page.key === "activities" ? (
            <ActivitiesPage locale={locale} categorySlug={activityCategorySlug} />
          ) : page.key === "blog" ? (
            <BlogPage key={locale} locale={locale} />
          ) : page.key === "jobs" ? (
            <JobsPage locale={locale} />
          ) : page.key === "contact" ? (
            <ContactPage />
          ) : (
            <ContentPage pageKey={page.key} />
          )}
        </>
      )}
    </PublicLayout>
  );
}

const router = createBrowserRouter([{ path: "*", element: <RouteContent /> }], { basename: import.meta.env.BASE_URL });

export default function App() {
  return (
    <BrandingProvider>
      <WebsiteOptionsProvider>
        <FooterSettingsProvider>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
        </FooterSettingsProvider>
      </WebsiteOptionsProvider>
    </BrandingProvider>
  );
}

function AppRoute() {
  return <LocalizedSite />;
}

function RouteContent() {
  return <UnsavedChangesProvider>
    <NavigationProgress><AppRoute /></NavigationProgress>
    <Toaster closeButton position="top-right" richColors toastOptions={{ classNames: { toast: "!w-[80vw] !max-w-[80vw] sm:!w-[22rem] sm:!max-w-[22rem]", title: "md:!text-[0.8125rem] lg:!text-sm", description: "md:!text-xs lg:!text-[0.8125rem]" } }} />
  </UnsavedChangesProvider>;
}
