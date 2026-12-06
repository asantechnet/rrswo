import { ensureCsrfCookie, httpClient } from "../api/httpClient";

export const listPublicServices = (locale, signal) => httpClient.get("/public/services", { params: { locale }, signal }).then((response) => response.data.data);
export const listServices = (params, signal) => httpClient.get("/services", { params, signal }).then((response) => response.data);
export const getService = (id, signal) => httpClient.get(`/services/${id}`, { signal }).then((response) => response.data.data);
export async function saveService(id, values) {
  await ensureCsrfCookie();
  const response = id ? await httpClient.put(`/services/${id}`, values) : await httpClient.post("/services", values);
  return response.data.data;
}
export async function deleteService(id) {
  await ensureCsrfCookie();
  await httpClient.delete(`/services/${id}`);
}
