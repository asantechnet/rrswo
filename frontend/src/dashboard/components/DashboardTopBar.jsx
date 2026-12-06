import { ExternalLink, LogOut, PanelLeftClose, PanelLeftOpen, UserRound } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useState } from "react";
import { useAuth } from "../../auth/authContext";
import { localizedPath, parseLocalizedPath } from "../../lib/localizedPath";
import AdministratorAvatar from "./AdministratorAvatar";
import { useUnsavedChangesRegistry } from "./editor/unsavedChangesContext";
import IconButton from "../../components/ui/IconButton";
import Button from "../../components/ui/Button";
import ConfirmationDialog from "../../components/ui/ConfirmationDialog";
import PublicLanguageSwitcher from "../../components/layout/header/LanguageSwitcher";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../components/ui/DropdownMenu";
import { dashboardSessionMessages } from "../dashboardSessionMessages";

export default function DashboardTopBar({ collapsed, locale, onOpenMenu, onToggleSidebar }) {
  const { t } = useTranslation();
  const { confirmAndSuspend } = useUnsavedChangesRegistry();
  const { administrator, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const dashboardSlug = parseLocalizedPath(location.pathname).slug;
  const SidebarToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const sessionMessages = dashboardSessionMessages[locale] ?? dashboardSessionMessages.en;
  const profilePath = localizedPath(locale, "dashboard/profile");
  const isProfileActive = location.pathname === profilePath;

  async function handleLogout() {
    if (isSigningOut) return;
    setIsLogoutDialogOpen(false);
    const restoreWarnings = await confirmAndSuspend();
    if (!restoreWarnings) return;

    setIsSigningOut(true);

    try {
      await logout();
      setIsLogoutDialogOpen(false);
      toast.success(sessionMessages.logoutSuccess);
      navigate(localizedPath(locale, "dashboard/login"), { replace: true });
    } catch {
      restoreWarnings();
      toast.error(sessionMessages.logoutError);
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-[4.75rem] shrink-0 items-center justify-between gap-3 border-b border-border bg-white/95 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-2">
        <IconButton aria-label={t("dashboard.openMenu")} className="group grid size-11 place-items-center rounded-md border-brand-primary/15 text-brand-primary transition-all duration-300 ease-out hover:border-brand-secondary hover:bg-brand-secondary/10 lg:hidden" onClick={onOpenMenu} variant="outline">
          <span aria-hidden="true" className="flex w-5 flex-col items-end gap-1">
            <span className="h-0.5 w-5 rounded-full bg-current transition-all duration-300 ease-out group-hover:w-3" />
            <span className="h-0.5 w-3 rounded-full bg-current transition-all duration-300 ease-out group-hover:w-5" />
            <span className="h-0.5 w-5 rounded-full bg-current transition-all duration-300 ease-out group-hover:w-3" />
          </span>
        </IconButton>
        <div className="hidden lg:block">
          <IconButton aria-label={t(`dashboard.${collapsed ? "expandSidebar" : "collapseSidebar"}`)} className="text-brand-primary hover:bg-brand-secondary/10" onClick={onToggleSidebar} variant="outline">
            <SidebarToggleIcon aria-hidden="true" className="size-5 rtl:-scale-x-100" />
          </IconButton>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Link
          aria-label={t("dashboard.viewWebsite")}
          className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-white px-3 text-sm font-bold text-brand-primary transition-colors duration-200 hover:border-brand-secondary hover:bg-brand-secondary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2 lg:min-h-10"
          rel="noopener noreferrer"
          target="_blank"
          to={localizedPath(locale)}
        >
          <span className="hidden md:inline">{t("dashboard.website")}</span>
          <ExternalLink aria-hidden="true" className="size-4" />
        </Link>
        <PublicLanguageSwitcher compact light locale={locale} onNavigate={(path) => navigate(`${path}${location.search}${location.hash}`)} slug={dashboardSlug} />
        <DropdownMenu dir={locale === "en" ? "ltr" : "rtl"}>
          <DropdownMenuTrigger>
            <Button aria-label={t("dashboard.accountMenu")} className="grid size-11 place-items-center rounded-full transition-colors hover:bg-brand-secondary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2 lg:size-10" size="none" variant="unstyled">
              <AdministratorAvatar administrator={administrator} className="size-full text-xs" decorative />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            aria-label={t("dashboard.accountMenu")}
            className="max-w-72"
            dir={locale === "en" ? "ltr" : "rtl"}
            side="bottom"
          >
            <DropdownMenuLabel className="normal-case">
              <span className="block truncate text-sm font-bold text-ink">{administrator?.name ?? t("dashboard.administrator")}</span>
              {administrator?.email && <span className="mt-0.5 block truncate text-xs font-medium text-muted">{administrator.email}</span>}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className={isProfileActive ? "bg-brand-secondary/10 text-brand-primary" : undefined}>
              <Link className="!cursor-pointer" to={localizedPath(locale, "dashboard/profile")}>
                <UserRound aria-hidden="true" className="size-4" />
                {t("dashboard.profile.title")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="!cursor-pointer"
              destructive
              onSelect={(event) => {
                event.preventDefault();
                setIsLogoutDialogOpen(true);
              }}
            >
              <LogOut aria-hidden="true" className="size-4" />
              {sessionMessages.signOut}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <ConfirmationDialog
        cancelLabel={sessionMessages.cancel}
        confirmLabel={sessionMessages.confirmSignOut}
        confirmVariant="destructive"
        description={sessionMessages.logoutDescription}
        dir={locale === "en" ? "ltr" : "rtl"}
        isPending={isSigningOut}
        onConfirm={() => { void handleLogout(); }}
        onOpenChange={setIsLogoutDialogOpen}
        open={isLogoutDialogOpen}
        pendingLabel={sessionMessages.signingOut}
        title={sessionMessages.logoutTitle}
      />
    </header>
  );
}
