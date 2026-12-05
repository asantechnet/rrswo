import { useState } from "react";
import { useBranding } from "../../branding/brandingContext";
import { defaultBranding } from "../../branding/brandingDefaults";

export default function BrandFavicon({ alt = "RRSWO", className = "" }) {
  const { branding } = useBranding();
  const [failedSources, setFailedSources] = useState([]);
  const preferredSource = branding.faviconUrl;
  const source = failedSources.includes(preferredSource)
    ? defaultBranding.faviconUrl
    : preferredSource;
  const hasImageError = source === defaultBranding.faviconUrl
    && failedSources.includes(defaultBranding.faviconUrl);

  if (hasImageError) {
    return (
      <span
        aria-label={alt}
        className={`grid place-items-center bg-brand-primary text-xs font-extrabold text-white ${className}`}
        role="img"
      >
        R
      </span>
    );
  }

  return (
    <img
      alt={alt}
      className={className}
      onError={() => {
        setFailedSources((sources) => (
          sources.includes(source) ? sources : [...sources, source]
        ));
      }}
      src={source}
    />
  );
}
