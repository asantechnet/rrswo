import { createContext, useContext } from "react";

export const WebsiteOptionsContext = createContext(null);

export function useWebsiteOptions() {
  const context = useContext(WebsiteOptionsContext);
  if (!context) throw new Error("useWebsiteOptions must be used within WebsiteOptionsProvider.");
  return context;
}
