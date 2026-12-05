import { ensureCsrfCookie, httpClient } from "../api/httpClient";

export const getSectionSettings = (section, edit = false) => httpClient.get(`/section-settings/${section}${edit ? "/edit" : ""}`).then((response) => response.data.data);
export async function saveSectionSettings(section, values) {
  await ensureCsrfCookie();
  return httpClient.put(`/section-settings/${section}`, values).then((response) => response.data.data);
}
