import { Link } from "react-router-dom";

/**
 * A route-level frame for dashboard create and edit pages.
 *
 * It deliberately contains no form state, API calls, or module copy. A feature
 * owns those concerns and composes its own fields inside this frame.
 */
export default function EditorPage({
  actions,
  breadcrumbs,
  children,
  className = "",
  description,
  eyebrow,
  title,
}) {
  return (
    <main
      className={`min-h-full w-full overflow-x-hidden bg-surface-muted p-4 lg:p-6 ${className}`}
    >
      <div className="w-full min-w-0 space-y-5 sm:space-y-6">
        {breadcrumbs && (
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {breadcrumbs.map((item, index) => (
                <li
                  className="flex items-center gap-2"
                  key={item.key ?? item.label}
                >
                  {index > 0 && (
                    <span aria-hidden="true" className="text-border">
                      /
                    </span>
                  )}
                  {item.href ? (
                    <Link
                      className="rounded-sm font-medium text-muted underline-offset-4 hover:text-brand-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
                      to={item.href}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span
                      aria-current={
                        index === breadcrumbs.length - 1 ? "page" : undefined
                      }
                      className="font-medium text-ink"
                    >
                      {item.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        {(title || description || eyebrow || actions) && (
          <header className="flex flex-col gap-4 border-b border-slate-300 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-3xl">
              {eyebrow && (
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-primary">
                  {eyebrow}
                </p>
              )}
              <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                {title}
              </h1>
              {description && (
                <p className="mt-2 text-sm leading-6 text-muted sm:text-base">
                  {description}
                </p>
              )}
            </div>
            {actions && <div className="shrink-0 self-end sm:self-auto">{actions}</div>}
          </header>
        )}

        {children}
      </div>
    </main>
  );
}
