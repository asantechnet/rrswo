import { AlertCircle, CheckCircle2, Info, LockKeyhole } from "lucide-react";

const statusStyles = {
  error: {
    Icon: AlertCircle,
    className: "border-red-200 bg-red-50 text-red-950",
    icon: "text-red-700",
  },
  info: {
    Icon: Info,
    className: "border-brand-secondary/25 bg-brand-secondary/[0.08] text-ink",
    icon: "text-brand-primary",
  },
  locked: {
    Icon: LockKeyhole,
    className: "border-amber-200 bg-amber-50 text-amber-950",
    icon: "text-amber-700",
  },
  success: {
    Icon: CheckCircle2,
    className: "border-emerald-200 bg-emerald-50 text-emerald-950",
    icon: "text-emerald-700",
  },
};

export default function AuthStatus({ children, title, variant = "info" }) {
  const style = statusStyles[variant] ?? statusStyles.info;
  const Icon = style.Icon;

  return (
    <section
      className={`rounded-md border p-4 text-sm leading-6 ${style.className}`}
      role={variant === "error" || variant === "locked" ? "alert" : "status"}
    >
      <div className="flex gap-3">
        <Icon
          aria-hidden="true"
          className={`mt-0.5 size-5 shrink-0 ${style.icon}`}
        />
        <div className="min-w-0">
          {title && <h2 className="font-bold">{title}</h2>}
          {children && <div className={title ? "mt-1" : ""}>{children}</div>}
        </div>
      </div>
    </section>
  );
}
