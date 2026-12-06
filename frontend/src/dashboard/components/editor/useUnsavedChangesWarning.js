import { useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { heroMessages } from "../../../content/homeHeroMessages";
import { useUnsavedChangesRegistry } from "./unsavedChangesContext";

export default function useUnsavedChangesWarning({ isDirty, message }) {
  const { i18n } = useTranslation();
  const registry = useUnsavedChangesRegistry();
  const key = useRef(Symbol("unsaved form"));
  const text = message ?? (heroMessages[i18n.resolvedLanguage] ?? heroMessages.en).discard;
  const { register, unregister } = registry;

  useEffect(() => {
    const id = key.current;
    if (!isDirty) return undefined;
    register(id, text);
    const beforeUnload = (event) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", beforeUnload);
    return () => { unregister(id); window.removeEventListener("beforeunload", beforeUnload); };
  }, [isDirty, register, unregister, text]);

  // Called immediately after a successful save, before navigating away.
  return useCallback(() => unregister(key.current), [unregister]);
}
