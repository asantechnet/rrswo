import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getPublicWebsiteOptions } from "./websiteOptionsApi";
import { WebsiteOptionsContext } from "./websiteOptionsContext";
import { defaultWebsiteOptions, toWebsiteOptions } from "./websiteOptionsDefaults";

export default function WebsiteOptionsProvider({ children }) {
  const [websiteOptions, setWebsiteOptions] = useState(defaultWebsiteOptions);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("loading");
  const hasRequestedInitialOptions = useRef(false);
  const refreshWebsiteOptions = useCallback(async () => {
    setStatus("loading"); setError(null);
    try { const nextOptions = toWebsiteOptions(await getPublicWebsiteOptions()); setWebsiteOptions(nextOptions); setStatus("ready"); return nextOptions; }
    catch (nextError) { setError(nextError); setStatus("error"); return null; }
  }, []);
  const updateWebsiteOptions = useCallback((options) => {
    const nextOptions = toWebsiteOptions(options); setWebsiteOptions(nextOptions); setError(null); setStatus("ready"); return nextOptions;
  }, []);
  useEffect(() => { if (hasRequestedInitialOptions.current) return; hasRequestedInitialOptions.current = true; void Promise.resolve().then(refreshWebsiteOptions); }, [refreshWebsiteOptions]);
  const value = useMemo(() => ({ websiteOptions, error, status, refreshWebsiteOptions, updateWebsiteOptions }), [websiteOptions, error, status, refreshWebsiteOptions, updateWebsiteOptions]);
  return <WebsiteOptionsContext.Provider value={value}>{children}</WebsiteOptionsContext.Provider>;
}
