import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { localizedPath } from "../lib/localizedPath";

export default function NotFoundPage({ locale }) {
  const { t } = useTranslation();

  return (
    <main className="grid min-h-screen place-items-center bg-surface-muted px-5 text-center">
      <div>
        <p className="font-heading text-6xl font-extrabold text-brand-secondary">404</p>
        <p className="mt-4 text-lg text-muted">{t("notFound")}</p>
        <Link
          to={localizedPath(locale)}
          className="mt-7 inline-flex rounded-md bg-brand-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-secondary"
        >
          {t("navigation.home")}
        </Link>
      </div>
    </main>
  );
}
