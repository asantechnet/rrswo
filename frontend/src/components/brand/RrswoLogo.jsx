import { useState } from "react";
import { useBranding } from "../../branding/brandingContext";
import { assetUrl } from "../../config/site";

const defaultLogoPaths = {
  default: "media/logo.png",
  inverse: "media/logo-white.png",
};

/**
 * Presentation-only logo that reads an already-loaded shared branding value.
 * A caller may still provide `src` for a one-off context.
 */
export default function RrswoLogo({
  alt = "RRSWO logo",
  className = "",
  imageClassName = "",
  src,
  variant = "default",
}) {
  const { branding } = useBranding();
  const [failedSources, setFailedSources] = useState([]);
  const fallbackSource = assetUrl(defaultLogoPaths[variant] ?? defaultLogoPaths.default);
  const brandingSource = variant === "inverse"
    ? branding.whiteLogoUrl
    : branding.darkLogoUrl;
  const preferredSource = src ?? brandingSource;
  const preferredSourceFailed = failedSources.includes(preferredSource);
  const source = preferredSourceFailed ? fallbackSource : preferredSource;
  const hasImageError = source === fallbackSource && failedSources.includes(fallbackSource);

  if (hasImageError) {
    return (
      <span
        aria-label={alt}
        className={`inline-flex items-center font-heading text-lg font-extrabold tracking-tight ${
          variant === "inverse" ? "text-white" : "text-brand-primary"
        } ${className}`}
        role="img"
      >
        RRSWO
      </span>
    );
  }

  return (
    <img
      alt={alt}
      className={`block object-contain ${className} ${imageClassName}`}
      onError={() => {
        setFailedSources((sources) => (
          sources.includes(source) ? sources : [...sources, source]
        ));
      }}
      src={source}
    />
  );
}
