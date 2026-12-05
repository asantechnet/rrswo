import { footerContent } from "../../content/footerContent";

export default function DashboardFooter({ locale }) {
  const content = footerContent[locale] ?? footerContent.en;

  return (
    <footer className="flex min-h-14 items-center justify-center border-t border-border bg-white px-4 py-3 text-center sm:px-6">
      <p className="text-sm text-muted">
        {content.developedBy}{" "}
        <a
          className="font-bold text-brand-primary underline decoration-brand-secondary/0 underline-offset-4 transition hover:decoration-brand-secondary focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
          href="https://asantech.net"
          rel="noreferrer"
          target="_blank"
        >
          Asan Tech
        </a>
      </p>
    </footer>
  );
}
