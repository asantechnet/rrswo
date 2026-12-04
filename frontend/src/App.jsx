import { lazy, Suspense } from "react";
import { BrowserRouter, useLocation } from "react-router-dom";
import "./i18n";
import AboutSection from "./components/home/AboutSection";
import ActivitiesCarousel from "./components/home/ActivitiesCarousel";
import BlogsCarousel from "./components/home/BlogsCarousel";
import CommunityBanner from "./components/home/CommunityBanner";
import ServicesSection from "./components/services/ServicesSection";
import Testimonial from "./components/testimonial/Testimonial";
import Breadcrumb from "./components/layout/Breadcrumb";
import Hero from "./components/home/Hero";
import PublicLayout from "./layouts/PublicLayout";
import { parseLocalizedPath } from "./lib/localizedPath";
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
import { blogRepository } from "./content/blogRepository";
import { getJobBySlug } from "./content/jobsContent";

const ComponentPreview = import.meta.env.DEV
  ? lazy(() => import("./dev/ComponentPreview.jsx"))
  : null;

function LocalizedSite() {
  const { pathname } = useLocation();
  const { locale, slug, page, activitySlug, blogSlug, jobSlug } =
    parseLocalizedPath(pathname);
  const activity = activitySlug ? getActivityBySlug(activitySlug) : null;
  const blog = blogSlug ? blogRepository.getBySlug(blogSlug) : null;
  const job = jobSlug ? getJobBySlug(jobSlug) : null;

  if (
    !page ||
    (activitySlug && !activity) ||
    (blogSlug && !blog) ||
    (jobSlug && !job)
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
          <BlogsCarousel locale={locale} />
        </main>
      ) : (
        <>
          <Breadcrumb
            detailCategory={
              activity
                ? (activity.content[locale] ?? activity.content.en).category
                : blog
                  ? (blog.content[locale] ?? blog.content.en).category
                  : undefined
            }
            detailTitle={
              activity
                ? (activity.content[locale] ?? activity.content.en).title
                : blog
                  ? (blog.content[locale] ?? blog.content.en).title
                  : job
                    ? (job.content[locale] ?? job.content.en).title
                    : undefined
            }
            locale={locale}
            page={page}
          />
          {activity ? (
            <ActivityDetailPage activity={activity} locale={locale} />
          ) : blog ? (
            <BlogPostPage blog={blog} locale={locale} />
          ) : job ? (
            <JobDetailPage job={job} locale={locale} />
          ) : page.key === "about" ? (
            <AboutPage locale={locale} />
          ) : page.key === "services" ? (
            <ServicesPage locale={locale} />
          ) : page.key === "activities" ? (
            <ActivitiesPage locale={locale} />
          ) : page.key === "blog" ? (
            <BlogPage locale={locale} />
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
    <BrowserRouter>
      <AppRoute />
    </BrowserRouter>
  );
}

function AppRoute() {
  const { pathname } = useLocation();

  if (ComponentPreview && pathname === "/__ui-preview") {
    return (
      <Suspense
        fallback={
          <main className="p-8 text-sm text-muted">
            Loading component preview…
          </main>
        }
      >
        <ComponentPreview />
      </Suspense>
    );
  }

  return <LocalizedSite />;
}
