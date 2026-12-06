import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useBlocker } from "react-router-dom";
import { parseLocalizedPath } from "../../../lib/localizedPath";
import ConfirmationDialog from "../../../components/ui/ConfirmationDialog";
import { UnsavedChangesContext } from "./unsavedChangesContext";

const messages = {
  en: { title: "Unsaved changes", description: "You have unsaved changes. If you leave, your changes will be lost.", cancel: "Keep editing", confirm: "Discard changes" },
  fa: { title: "تغییرات ذخیره‌نشده", description: "تغییرات ذخیره‌نشده دارید. اگر صفحه را ترک کنید، این تغییرات از دست می‌روند.", cancel: "ادامه ویرایش", confirm: "صرف‌نظر از تغییرات" },
  ps: { title: "ناخوندي بدلونونه", description: "تاسو ناخوندي بدلونونه لرئ. که پاڼه پرېږدئ، دا بدلونونه به له منځه ولاړ شي.", cancel: "سمون ته دوام ورکړئ", confirm: "بدلونونه پرېږدئ" },
};

export function UnsavedChangesProvider({ children }) {
  const { i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? "en";
  const copy = messages[locale] ?? messages.en;
  const entries = useRef(new Map());
  const [pendingAction, setPendingAction] = useState(null);
  const register = useCallback((key, message) => { entries.current.set(key, message); }, []);
  const unregister = useCallback((key) => { entries.current.delete(key); }, []);
  const confirmAndSuspend = useCallback(() => {
    if (!entries.current.size) return Promise.resolve(() => {});
    return new Promise((resolve) => setPendingAction(() => resolve));
  }, []);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    const current = parseLocalizedPath(currentLocation.pathname);
    const next = parseLocalizedPath(nextLocation.pathname);
    const sameProjectEditor = /^projects\/(new|\d+\/edit)$/.test(current.dashboardPath ?? "") && current.dashboardPath === next.dashboardPath && current.locale !== next.locale && currentLocation.search === nextLocation.search && currentLocation.hash === nextLocation.hash;
    return !sameProjectEditor && entries.current.size > 0 && (currentLocation.pathname !== nextLocation.pathname || currentLocation.search !== nextLocation.search || currentLocation.hash !== nextLocation.hash);
  });

  function cancel() {
    if (pendingAction) {
      pendingAction(null);
      setPendingAction(null);
    }
    if (blocker.state === "blocked") {
      blocker.reset();
      window.dispatchEvent(new Event("unsaved-navigation-cancelled"));
    }
  }

  function confirm() {
    if (pendingAction) {
      const previous = new Map(entries.current);
      entries.current.clear();
      pendingAction(() => { for (const [key, value] of previous) entries.current.set(key, value); });
      setPendingAction(null);
    } else if (blocker.state === "blocked") {
      blocker.proceed();
    }
  }

  return <UnsavedChangesContext.Provider value={{ register, unregister, confirmAndSuspend }}>
    {children}
    <ConfirmationDialog open={Boolean(pendingAction) || blocker.state === "blocked"} onOpenChange={(open) => { if (!open) cancel(); }} onConfirm={confirm} title={copy.title} description={copy.description} cancelLabel={copy.cancel} confirmLabel={copy.confirm} confirmVariant="destructive" dir={locale === "en" ? "ltr" : "rtl"} />
  </UnsavedChangesContext.Provider>;
}
