import { ensureCsrfCookie, httpClient } from "../api/httpClient";

export async function getPublicBranding() {
  const { data } = await httpClient.get("/branding");
  return data.data;
}

export async function saveBranding({
  darkLogo,
  darkLogoMediaId,
  favicon,
  faviconMediaId,
  primaryColor,
  removeDarkLogo,
  removeFavicon,
  removeWhiteLogo,
  secondaryColor,
  showDonateButton,
  whiteLogo,
  whiteLogoMediaId,
}) {
  await ensureCsrfCookie();

  const formData = new FormData();
  formData.append("primary_color", primaryColor);
  formData.append("secondary_color", secondaryColor);
  formData.append("show_donate_button", showDonateButton ? "1" : "0");
  formData.append("remove_dark_logo", removeDarkLogo ? "1" : "0");
  formData.append("remove_white_logo", removeWhiteLogo ? "1" : "0");
  formData.append("remove_favicon", removeFavicon ? "1" : "0");

  if (darkLogo) formData.append("dark_logo", darkLogo);
  if (darkLogoMediaId) formData.append("dark_logo_media_id", String(darkLogoMediaId));
  if (whiteLogo) formData.append("white_logo", whiteLogo);
  if (whiteLogoMediaId) formData.append("white_logo_media_id", String(whiteLogoMediaId));
  if (favicon) formData.append("favicon", favicon);
  if (faviconMediaId) formData.append("favicon_media_id", String(faviconMediaId));

  const { data } = await httpClient.post("/branding", formData);
  return data.data;
}
