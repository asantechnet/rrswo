export default function EditorSection({
  children,
  className = "",
  description,
  title,
}) {
  return (
    <section
      className={`w-full min-w-0 max-w-full rounded-lg border border-border bg-white p-4 shadow-card sm:p-6 ${className}`}
    >
      {(title || description) && (
        <div className="border-b border-border pb-4">
          {title && (
            <h2 className="font-heading text-base font-extrabold text-ink">
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-1 text-xs leading-5 text-slate-400">{description}</p>
          )}
        </div>
      )}
      <div className={title || description ? "pt-5" : ""}>{children}</div>
    </section>
  );
}
