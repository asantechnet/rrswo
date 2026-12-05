import FooterSettingsProvider from "./content/FooterSettingsProvider";
import FooterSettingsPage from "./dashboard/pages/FooterSettingsPage";
import { BrowserRouter, Navigate, useLocation } from "react-router-dom";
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
import NotFoundPage from "./pages/NotFoundPage";
import ServicesPage from "./pages/ServicesPage";
import ContactPage from "./pages/ContactPage";
import JobDetailPage from "./pages/JobDetailPage";
import JobsPage from "./pages/JobsPage";
import { getActivityBySlug } from "./content/activitiesContent";
import DashboardLayout from "./dashboard/layouts/DashboardLayout";
import DashboardOverviewPage from "./dashboard/pages/DashboardOverviewPage";
import DashboardPlaceholderPage from "./dashboard/pages/DashboardPlaceholderPage";
import AdministratorProfilePage from "./dashboard/pages/AdministratorProfilePage";
import BrandingSettingsPage from "./dashboard/pages/BrandingSettingsPage";
import MediaLibraryPage from "./dashboard/pages/MediaLibraryPage";
import BlogListPage from "./dashboard/pages/BlogListPage";
import BlogEditorPage from "./dashboard/pages/BlogEditorPage";
import JobListPage from "./dashboard/pages/JobListPage";
import JobEditorPage from "./dashboard/pages/JobEditorPage";
import SectionSettingsPage from "./dashboard/pages/SectionSettingsPage";
import EmailConfigurationPage from "./dashboard/pages/EmailConfigurationPage";
import AboutSettingsPage from "./dashboard/pages/AboutSettingsPage";
import HomeHeroSettingsPage from "./dashboard/pages/HomeHeroSettingsPage";
import { getAuthRoute } from "./auth/authRoutes";
import AuthPages from "./auth/AuthPages";
import { AuthProvider } from "./auth/AuthProvider";
import { DashboardAccess, LoginAccess } from "./auth/DashboardAccess";
import BrandingProvider from "./branding/BrandingProvider";

function LocalizedSite() {
  const { pathname, search } = useLocation();
  const { locale, slug, page, activitySlug, blogSlug, jobSlug, dashboardPath } =
    parseLocalizedPath(pathname);
  const activity = activitySlug ? getActivityBySlug(activitySlug) : null;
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
          ) : dashboardPath === "media" ? (
            <MediaLibraryPage locale={locale} />
          ) : dashboardPath === "testimonial" || dashboardPath === "banner" ? (
            <SectionSettingsPage key={dashboardPath} locale={locale} section={dashboardPath} />
          ) : dashboardPath === "about" ? (
            <AboutSettingsPage locale={locale} />
          ) : dashboardPath === "home" ? (
            <HomeHeroSettingsPage locale={locale} />
          ) : dashboardPath === "blog" ? (
            <BlogListPage locale={locale} />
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

  if (
    !page ||
    (activitySlug && !activity)
  ) {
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
          <ServicesSection locale={locale} />
          <Testimonial locale={locale} />
          <ActivitiesCarousel locale={locale} />
          <CommunityBanner locale={locale} />
          <BlogsCarousel key={locale} locale={locale} />
        </main>
      ) : (
        <>
          {!blogSlug && !jobSlug && <Breadcrumb
            detailCategory={
              activity
                ? (activity.content[locale] ?? activity.content.en).category
                : undefined
            }
            detailTitle={
              activity
                ? (activity.content[locale] ?? activity.content.en).title
                : undefined
            }
            locale={locale}
            page={page}
          />}
          {activity ? (
            <ActivityDetailPage activity={activity} locale={locale} />
          ) : blogSlug ? (
            <BlogPostPage key={`${locale}:${blogSlug}`} slug={blogSlug} locale={locale} page={page} />
          ) : jobSlug ? (
            <JobDetailPage key={`${locale}:${jobSlug}`} slug={jobSlug} locale={locale} page={page} />
          ) : page.key === "about" ? (
            <AboutPage locale={locale} />
          ) : page.key === "services" ? (
            <ServicesPage locale={locale} />
          ) : page.key === "activities" ? (
            <ActivitiesPage locale={locale} />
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

export default function App() {
  return (
    <BrandingProvider>
      <FooterSettingsProvider>
      <AuthProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <NavigationProgress>
            <AppRoute />
          </NavigationProgress>
          <Toaster
            closeButton
            position="top-right"
            richColors
            toastOptions={{
              classNames: {
                toast: "!w-[80vw] !max-w-[80vw] sm:!w-[22rem] sm:!max-w-[22rem]",
                title: "md:!text-[0.8125rem] lg:!text-sm",
                description: "md:!text-xs lg:!text-[0.8125rem]",
              },
            }}
          />
        </BrowserRouter>
      </AuthProvider>
      </FooterSettingsProvider>
    </BrandingProvider>
  );
}

function AppRoute() {
  return <LocalizedSite />;
}
