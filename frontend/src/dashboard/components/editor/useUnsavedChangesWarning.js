import { useCallback, useEffect } from "react";

/**
 * Protects browser refreshes and tab/window closes while an editor is dirty.
 * BrowserRouter is not a React Router data router, so it cannot safely block
 * in-app route transitions. Use confirmDiscard from a feature's cancel/link
 * handler until dashboard routing adopts a data router.
 */
export default function useUnsavedChangesWarning({
  isDirty,
  message = "You have unsaved changes. Do you want to leave this page?",
}) {
  useEffect(() => {
    if (!isDirty) return undefined;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  return useCallback(
    () => !isDirty || window.confirm(message),
    [isDirty, message],
  );
}
