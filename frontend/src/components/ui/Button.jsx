import { forwardRef } from "react";

const variants = {
  primary: "bg-brand-primary text-white shadow-sm hover:bg-[var(--brand-primary-hover)]",
  secondary: "bg-brand-secondary text-white shadow-sm hover:bg-[var(--brand-secondary-hover)]",
  outline:
    "border border-border bg-white text-brand-primary hover:border-brand-secondary hover:bg-brand-secondary/10",
  destructive: "bg-red-600 text-white shadow-sm hover:bg-red-700",
  unstyled: "",
};

const sizes = {
  sm: "min-h-9 gap-1.5 px-2.5 text-xs sm:px-3",
  md: "min-h-10 gap-1.5 px-3 text-xs sm:gap-2 sm:px-4 sm:text-sm",
  lg: "min-h-10 gap-1.5 px-3.5 text-sm sm:min-h-11 sm:gap-2 sm:px-5",
  none: "",
};

function joinClasses(...classes) {
  return classes.filter(Boolean).join(" ");
}

const Button = forwardRef(function Button(
  {
    children,
    className,
    endIcon,
    isLoading = false,
    loadingLabel = "Loading",
    size = "md",
    startIcon,
    type = "button",
    variant = "primary",
    disabled,
    ...props
  },
  ref,
) {
  const isDisabled = disabled || isLoading;
  const isUnstyled = variant === "unstyled";

  return (
    <button
      {...props}
      ref={ref}
      aria-busy={isLoading || undefined}
      className={joinClasses(
        !isUnstyled &&
          "inline-flex items-center justify-center rounded-md font-bold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-55",
        variants[variant] ?? variants.primary,
        sizes[size] ?? sizes.md,
        className,
      )}
      disabled={isDisabled}
      type={type}
    >
      {isLoading && (
        <span
          aria-hidden="true"
          className="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent"
        />
      )}
      {isLoading && <span className="sr-only">{loadingLabel}</span>}
      {startIcon && !isLoading && (
        <span aria-hidden="true" className="shrink-0">
          {startIcon}
        </span>
      )}
      {children}
      {endIcon && (
        <span aria-hidden="true" className="shrink-0">
          {endIcon}
        </span>
      )}
    </button>
  );
});

export default Button;
