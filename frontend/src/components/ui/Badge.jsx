const variants = {
  neutral: "bg-surface-muted text-ink ring-border",
  primary: "bg-brand-primary/10 text-brand-primary ring-brand-primary/15",
  secondary: "bg-brand-secondary/15 text-brand-primary ring-brand-secondary/25",
  success: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  warning: "bg-amber-50 text-amber-800 ring-amber-200",
  danger: "bg-red-50 text-red-700 ring-red-200",
};

export default function Badge({ children, className, variant = "neutral" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-1 text-[0.6875rem] font-bold leading-none ring-1 ring-inset sm:px-2.5 sm:text-xs ${variants[variant] ?? variants.neutral} ${className ?? ""}`}
    >
      {children}
    </span>
  );
}
