import { Dialog as DialogPrimitive } from "radix-ui";
import { useTranslation } from "react-i18next";
import DashboardSidebar from "./DashboardSidebar";

export default function DashboardDrawer({ activePath, locale, onOpenChange, open }) {
  const { t } = useTranslation();

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="ui-dashboard-drawer-overlay fixed inset-0 z-40 bg-brand-primary/45 backdrop-blur-sm lg:hidden" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="ui-dashboard-drawer fixed inset-y-0 start-0 z-50 w-[min(21rem,92vw)] outline-none lg:hidden"
        >
          <DialogPrimitive.Title className="sr-only">{t("dashboard.navigationLabel")}</DialogPrimitive.Title>
          <DashboardSidebar activePath={activePath} locale={locale} mobile onNavigate={() => onOpenChange(false)} onRequestClose={() => onOpenChange(false)} />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
