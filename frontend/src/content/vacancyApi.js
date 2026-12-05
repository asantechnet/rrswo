import { ensureCsrfCookie, httpClient } from "../api/httpClient";
import { formatCalendarValue, valueToCalendarParts } from "../components/ui/dateUtils";

export const listVacancies = (params) => httpClient.get("/vacancies", { params }).then((r) => r.data);
export const getVacancy = (id) => httpClient.get(`/vacancies/${id}`).then((r) => r.data.data);
export async function saveVacancy(id, values) {
  await ensureCsrfCookie();
  const response = id ? await httpClient.put(`/vacancies/${id}`, values) : await httpClient.post("/vacancies", values);
  return response.data.data;
}
export async function deleteVacancy(id) { await ensureCsrfCookie(); await httpClient.delete(`/vacancies/${id}`); }
export const listPublicVacancies = (params) => httpClient.get("/public/vacancies", { params }).then((r) => r.data);
export const getPublicVacancy = (slug, locale) => httpClient.get(`/public/vacancies/${encodeURIComponent(slug)}`, { params: { locale } }).then((r) => r.data.data);

export function mapVacancy(job, locale) {
  return { id: job.id, slug: job.slug, content: { [locale]: {
    title: job.title, summary: job.summary, department: job.department,
    type: job.employment_type, location: job.location, deadline: formatCalendarValue(valueToCalendarParts(job.closing_date, locale, "date"), locale, "date"),
    description: job.description,
  } } };
}
