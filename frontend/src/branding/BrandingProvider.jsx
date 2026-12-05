import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getPublicBranding } from "./brandingApi";
import { BrandingContext } from "./brandingContext";
import {
  DEFAULT_PRIMARY_COLOR,
  DEFAULT_SECONDARY_COLOR,
  defaultBranding,
  toBrandingSettings,
} from "./brandingDefaults";

function mixWithBlack(hex, amount) {
  const channels = [1, 3, 5].map((offset) =>
    Number.parseInt(hex.slice(offset, offset + 2), 16),
  );
  const shade = channels
    .map((channel) =>
      Math.round(channel * (1 - amount))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");

  return `#${shade}`;
}

function applyBranding(branding) {
  const root = document.documentElement;
  root.style.setProperty("--brand-primary", branding.primaryColor);
  root.style.setProperty("--brand-secondary", branding.secondaryColor);

  // The exact existing hover values are retained for the shipped defaults.
  // Custom colors use the same restrained darkening rule throughout the UI.
  root.style.setProperty(
    "--brand-primary-hover",
    branding.primaryColor === DEFAULT_PRIMARY_COLOR
      ? "#0a1a50"
      : mixWithBlack(branding.primaryColor, 0.2),
  );
  root.style.setProperty(
    "--brand-secondary-hover",
    branding.secondaryColor === DEFAULT_SECONDARY_COLOR
      ? "#5579e8"
      : mixWithBlack(branding.secondaryColor, 0.12),
  );
}

function applyFavicon(faviconUrl) {
  let link = document.querySelector("link[data-rrswo-favicon]");

  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    link.dataset.rrswoFavicon = "true";
    document.head.append(link);
  }

  link.dataset.rrswoFaviconSource = faviconUrl;
  link.href = faviconUrl;

  // Link elements do not provide consistent error events across browsers.
  // Preflight a custom image and leave the bundled favicon in place if its
  // saved public-storage URL is no longer reachable.
  if (faviconUrl !== defaultBranding.faviconUrl) {
    const image = new Image();
    image.onerror = () => {
      if (link.dataset.rrswoFaviconSource === faviconUrl) {
        link.href = defaultBranding.faviconUrl;
      }
    };
    image.src = faviconUrl;
  }
}

export default function BrandingProvider({ children }) {
  const [branding, setBranding] = useState(defaultBranding);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("loading");
  const hasRequestedInitialBranding = useRef(false);

  const refreshBranding = useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      const nextBranding = toBrandingSettings(await getPublicBranding());
      setBranding(nextBranding);
      setStatus("ready");
      return nextBranding;
    } catch (nextError) {
      setError(nextError);
      setStatus("error");
      return null;
    }
  }, []);

  const updateBranding = useCallback((settings) => {
    const nextBranding = toBrandingSettings(settings);
    setBranding(nextBranding);
    setError(null);
    setStatus("ready");
    return nextBranding;
  }, []);

  useEffect(() => {
    if (hasRequestedInitialBranding.current) return;
    hasRequestedInitialBranding.current = true;

    // Deferring the initial request avoids a synchronous state transition from
    // the effect while still starting it immediately after mount.
    void Promise.resolve().then(refreshBranding);
  }, [refreshBranding]);

  useEffect(() => {
    applyBranding(branding);
    applyFavicon(branding.faviconUrl);
  }, [branding]);

  const value = useMemo(
    () => ({ branding, error, refreshBranding, status, updateBranding }),
    [branding, error, refreshBranding, status, updateBranding],
  );

  return (
    <BrandingContext.Provider value={value}>
      {children}
    </BrandingContext.Provider>
  );
}
