import { createContext, useContext } from "react";
export const FooterSettingsContext = createContext(null);
export function useFooterSettings() { return useContext(FooterSettingsContext); }
export const socialNetworks = [
  { key: "instagram", label: "Instagram", iconUrl: "https://cdn.simpleicons.org/instagram/FFFFFF" },
  { key: "facebook", label: "Facebook", iconUrl: "https://cdn.simpleicons.org/facebook/FFFFFF" },
  { key: "twitter", label: "Twitter/X", iconUrl: "https://cdn.simpleicons.org/x/FFFFFF" },
  { key: "youtube", label: "YouTube", iconUrl: "https://cdn.simpleicons.org/youtube/FFFFFF" },
];
export const phoneDigits = (phone) => (phone ?? "").replace(/\D/g, "");
