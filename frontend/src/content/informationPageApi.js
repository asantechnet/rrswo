import { ensureCsrfCookie, httpClient } from "../api/httpClient";

export const listInformation = (type, params, signal) => httpClient.get(`/information/${type}`, { params, signal }).then((response) => response.data);
export const getInformation = (type, id, signal) => httpClient.get(`/information/${type}/${id}`, { signal }).then((response) => response.data.data);
export const getPublicInformation = (type, locale, signal) => httpClient.get(`/public/information/${type}`, { params: { locale }, signal }).then((response) => response.data.data);
export const informationPdfUrl = (type, id) => `${httpClient.defaults.baseURL}/public/information/${type}/${id}/pdf`;
export async function deleteInformation(type, id) {
  await ensureCsrfCookie();
  await httpClient.delete(`/information/${type}/${id}`);
}
export async function saveInformation(type, id, values) {
  await ensureCsrfCookie();
  const form = new FormData();
  form.append("translations", JSON.stringify(values.translations));
  form.append("status", values.status);
  if (values.start_date) form.append("start_date", values.start_date);
  if (values.end_date) form.append("end_date", values.end_date);
  if (values.media_id) form.append("media_id", String(values.media_id));
  if (values.pdf) form.append("pdf", values.pdf);
  if (values.remove_pdf) form.append("remove_pdf", "1");
  return httpClient.post(`/information/${type}${id ? `/${id}` : ""}`, form).then((response) => response.data.data);
}
