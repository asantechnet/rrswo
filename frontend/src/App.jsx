import { BrowserRouter, useLocation } from "react-router-dom";
import "./i18n";
import AboutSection from "./components/home/AboutSection";
import ServicesSection from "./components/services/ServicesSection";
import Testimonial from "./components/testimonial/Testimonial";
import Breadcrumb from "./components/layout/Breadcrumb";
import Hero from "./components/home/Hero";
import PublicLayout from "./layouts/PublicLayout";
import { parseLocalizedPath } from "./lib/localizedPath";
import AboutPage from "./pages/AboutPage";
import ContentPage from "./pages/ContentPage";
import NotFoundPage from "./pages/NotFoundPage";
import ServicesPage from "./pages/ServicesPage";

function LocalizedSite() {
  const { pathname } = useLocation();
  const { locale, slug, page } = parseLocalizedPath(pathname);

  if (!page) {
    return (
      <PublicLayout locale={locale} slug={slug}>
        <NotFoundPage locale={locale} />
      </PublicLayout>
    );
  }

  return (
    <PublicLayout locale={locale} slug={slug}>
      {page.key === "home" ? (
        <main>
          <Hero />
          <AboutSection locale={locale} />
          <ServicesSection locale={locale} />
          <Testimonial locale={locale} />
        </main>
      ) : (
        <>
          <Breadcrumb locale={locale} page={page} />
          {page.key === "about" ? <AboutPage locale={locale} /> : page.key === "services" ? <ServicesPage locale={locale} /> : <ContentPage pageKey={page.key} />}
        </>
      )}
    </PublicLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LocalizedSite />
    </BrowserRouter>
  );
}
