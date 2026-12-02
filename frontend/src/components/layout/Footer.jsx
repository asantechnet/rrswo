import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { footerContent } from "../../content/footerContent";
import { assetUrl, navigationItems } from "../../config/site";
import { localizedPath } from "../../lib/localizedPath";

const exploreLinks = navigationItems.slice(0, 3);
const quickLinks = navigationItems.slice(3);

const socialLinks = [
  {
    label: "Instagram",
    iconUrl: "https://cdn.simpleicons.org/instagram/FFFFFF",
  },
  { label: "Facebook", iconUrl: "https://cdn.simpleicons.org/facebook/FFFFFF" },
  { label: "YouTube", iconUrl: "https://cdn.simpleicons.org/youtube/FFFFFF" },
  { label: "Telegram", iconUrl: "https://cdn.simpleicons.org/telegram/FFFFFF" },
];

function FooterLinks({ items, locale }) {
  const { t } = useTranslation();

  return (
    <ul className="ms-4 list-disc space-y-2 text-base marker:text-brand-secondary lg:space-y-3">
      {items.map((item) => (
        <li key={item.key}>
          <Link
            className="text-ink transition-colors duration-200 hover:text-brand-primary"
            to={localizedPath(locale, item.slug)}
          >
            {t(`navigation.${item.key}`)}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Footer({ locale }) {
  const content = footerContent[locale] ?? footerContent.en;

  return (
    <footer className="relative space-y-6 bg-surface-muted px-4 pb-6 pt-20 sm:px-6 md:space-y-8 md:px-8 md:pb-8 md:pt-12 lg:px-16 lg:pb-10 lg:pt-20 xl:px-20 xl:pt-24">
      <div className="absolute -top-12 left-1/2 flex w-[calc(100%-2rem)] -translate-x-1/2 items-center justify-center text-white sm:w-auto md:-top-9 lg:-top-8">
        <form
          className="flex w-full items-center gap-2 rounded-2xl bg-brand-primary p-4 shadow-lg shadow-brand-primary/15 sm:w-auto md:gap-10"
          onSubmit={(event) => event.preventDefault()}
        >
          <p className="shrink-0 text-center text-sm font-medium sm:text-base">
            {content.newsletterTitle}
          </p>
          <div className="relative min-w-0 flex-1 sm:w-72 sm:flex-none">
            <label className="sr-only" htmlFor={`footer-email-${locale}`}>
              {content.newsletterPlaceholder}
            </label>
            <input
              className="w-full rounded-lg bg-white px-3 py-2 pe-24 text-sm text-ink outline-none ring-brand-secondary transition focus:ring-2"
              id={`footer-email-${locale}`}
              name="email"
              placeholder={content.newsletterPlaceholder}
              type="email"
            />
            <button
              className="absolute end-1 top-1/2 -translate-y-1/2 rounded-md bg-brand-secondary px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#5579e8] focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-brand-primary"
              type="submit"
            >
              {content.newsletterButton}
            </button>
          </div>
        </form>
      </div>

      <div className="flex flex-col items-start gap-12 lg:flex-row lg:justify-between lg:gap-10">
        <div className="space-y-2 lg:space-y-5">
          <h2 className="text-h3 font-medium text-ink">
            {content.exploreTitle}
          </h2>
          <FooterLinks items={exploreLinks} locale={locale} />
        </div>

        <div className="flex flex-col space-y-2 lg:items-center lg:justify-center lg:space-y-5">
          <Link aria-label="RRSWO home" to={localizedPath(locale)}>
            <img
              alt="RRSWO"
              className="w-32 xl:w-36"
              src={assetUrl("media/logo.png")}
            />
          </Link>
          <p className="max-w-md text-base text-ink lg:text-center lg:text-xl">
            {content.tagline}
          </p>
          <ul className="flex items-center gap-2 text-white lg:text-lg">
            {socialLinks.map(({ label, iconUrl }) => (
              <li
                className="group rounded-full bg-brand-primary p-2 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:bg-brand-secondary hover:shadow-md hover:shadow-brand-secondary/30"
                key={label}
              >
                <a
                  aria-label={label}
                  className="block rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
                  href="#"
                  onClick={(event) => event.preventDefault()}
                >
                  <img
                    alt=""
                    className="size-[1.125rem] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6"
                    height="18"
                    src={iconUrl}
                    width="18"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2 lg:space-y-5">
          <h2 className="text-h3 font-medium text-ink">
            {content.quickLinksTitle}
          </h2>
          <FooterLinks items={quickLinks} locale={locale} />
        </div>
      </div>

      <hr className="border-ink/15" />

      <div className="flex items-center justify-between gap-2 text-xs text-ink sm:text-sm md:text-base">
        <p>
          © {new Date().getFullYear()} {content.rrswo}. {content.copyright}
        </p>
        <p>
          {content.developedBy}{" "}
          <a
            className="font-semibold text-brand-primary underline decoration-brand-secondary/0 underline-offset-4 transition-all duration-200 hover:text-brand-secondary hover:decoration-brand-secondary focus:outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-brand-secondary"
            href="https://asantech.net"
            rel="noreferrer"
            target="_blank"
          >
            Asan Tech
          </a>
        </p>
      </div>
    </footer>
  );
}
