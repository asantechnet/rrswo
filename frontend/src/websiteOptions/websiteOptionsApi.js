import { ensureCsrfCookie, httpClient } from "../api/httpClient";

export async function getPublicWebsiteOptions() {
  const { data } = await httpClient.get("/website-options");
  return data.data;
}

export async function saveWebsiteOptions(values) {
  await ensureCsrfCookie();
  const { data } = await httpClient.put("/website-options", {
    show_donate_button: values.showDonateButton,
    breadcrumb_background_media_id: values.breadcrumbBackgroundMediaId,
    contact_us_media_id: values.contactUsMediaId,
  });
  return data.data;
}
