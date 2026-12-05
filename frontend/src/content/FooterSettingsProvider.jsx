import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { httpClient } from "../api/httpClient";
import { FooterSettingsContext } from "./footerSettingsContext";

export default function FooterSettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [status, setStatus] = useState("loading");
  const requested = useRef(false);
  const refresh = useCallback(async () => {
    setStatus("loading");
    try { const response = await httpClient.get("/footer-settings"); setSettings(response.data.data); setStatus("ready"); }
    catch { setStatus("error"); }
  }, []);
  useEffect(() => { if (!requested.current) { requested.current = true; void Promise.resolve().then(refresh); } }, [refresh]);
  const update = useCallback((data) => { setSettings(data); setStatus("ready"); }, []);
  const value = useMemo(() => ({ settings, status, refresh, update }), [settings, status, refresh, update]);
  return <FooterSettingsContext.Provider value={value}>{children}</FooterSettingsContext.Provider>;
}
