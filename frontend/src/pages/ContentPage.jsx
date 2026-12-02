import { useTranslation } from "react-i18next";

export default function ContentPage({ pageKey }) {
  const { t } = useTranslation();

  return (
    <main className="grid min-h-[32rem] place-items-center bg-surface-muted px-5 py-16 text-center sm:px-8">
      <div className="max-w-2xl">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand-secondary">RRSWO</p>
        <h1 className="mt-4 font-heading text-h1 font-extrabold tracking-tight text-brand-primary">
          {t(`pages.${pageKey}.title`)}
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-muted sm:text-lg">{t("preparing")}</p>
      </div>
    </main>
  );
}
