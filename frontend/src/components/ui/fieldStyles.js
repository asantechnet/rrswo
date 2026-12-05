const baseFieldClasses =
  "rounded-md border bg-white text-ink shadow-[0_1px_2px_var(--brand-primary-shadow-035)] outline-none transition-[border-color,box-shadow,background-color] duration-200 hover:border-brand-secondary/55 focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/22 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-muted";

const normalFieldClasses = "border-border";
const errorFieldClasses =
  "border-red-500 hover:border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/18";

/**
 * Shared visual treatment for dashboard field controls. Individual controls
 * provide only their own layout and content-specific classes through `extra`.
 */
export function fieldControlClassName({
  className,
  error = false,
  extra = "",
}) {
  return [
    baseFieldClasses,
    error ? errorFieldClasses : normalFieldClasses,
    extra,
    className,
  ]
    .filter(Boolean)
    .join(" ");
}
