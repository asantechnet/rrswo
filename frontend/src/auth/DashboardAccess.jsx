import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { localizedPath } from "../lib/localizedPath";
import { useAuth } from "./authContext";
import AuthPageSkeleton from "./AuthPageSkeleton";
import DashboardAccessSkeleton from "../dashboard/components/DashboardAccessSkeleton";

export function DashboardAccess({ children, locale, path }) {
  const { isAuthenticated, refreshAdministrator, sessionStatus } = useAuth();
  const location = useLocation();
  const isChecking = useSessionCheck(refreshAdministrator, sessionStatus);

  if (isChecking) {
    return <DashboardAccessSkeleton locale={locale} path={path} />;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        replace
        state={{
          from: { pathname: location.pathname, search: location.search },
        }}
        to={localizedPath(locale, "dashboard/login")}
      />
    );
  }

  return children;
}

export function LoginAccess({ children, locale }) {
  const { isAuthenticated, refreshAdministrator, sessionStatus } = useAuth();
  const isChecking = useSessionCheck(refreshAdministrator, sessionStatus);

  if (isChecking) {
    return <AuthPageSkeleton locale={locale} />;
  }

  if (isAuthenticated) {
    return <Navigate replace to={localizedPath(locale, "dashboard")} />;
  }

  return children;
}

function useSessionCheck(refreshAdministrator, sessionStatus) {
  useEffect(() => {
    if (sessionStatus === "unknown") void refreshAdministrator();
  }, [refreshAdministrator, sessionStatus]);

  return sessionStatus === "unknown";
}
