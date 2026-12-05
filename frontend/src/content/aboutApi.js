import { ensureCsrfCookie, httpClient } from "../api/httpClient";

export const getAboutSettings = () => httpClient.get("/about-settings").then((response) => response.data.data);
export const getAboutSettingsForEdit = () => httpClient.get("/about-settings/edit").then((response) => response.data.data);

export async function saveAboutSettings(values) {
  await ensureCsrfCookie();
  return httpClient.put("/about-settings", values).then((response) => response.data.data);
}
