import { ensureCsrfCookie, httpClient } from "../api/httpClient";
export async function saveFooterSettings(values) {
  await ensureCsrfCookie();
  return (await httpClient.put("/footer-settings", values)).data.data;
}
