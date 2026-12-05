import { createContext, useContext } from "react";

export const BrandingContext = createContext(null);

export function useBranding() {
  const context = useContext(BrandingContext);

  if (!context) {
    throw new Error("useBranding must be used within BrandingProvider.");
  }

  return context;
}
