import { ensureCsrfCookie, httpClient } from "../api/httpClient";

export const listPrograms = (params) => httpClient.get("/programs", { params }).then((response) => response.data);
export const getProgram = (id) => httpClient.get(`/programs/${id}`).then((response) => response.data.data);
export const listProgramCategories = () => httpClient.get("/program-categories").then((response) => response.data);

export async function saveProgram(id, values) {
  await ensureCsrfCookie();
  const response = id
    ? await httpClient.put(`/programs/${id}`, values)
    : await httpClient.post("/programs", values);
  return response.data.data;
}

export async function deleteProgram(id) {
  await ensureCsrfCookie();
  await httpClient.delete(`/programs/${id}`);
}

export async function saveProgramCategory(id, values) {
  await ensureCsrfCookie();
  const response = id
    ? await httpClient.put(`/program-categories/${id}`, values)
    : await httpClient.post("/program-categories", values);
  return response.data;
}

export async function deleteProgramCategory(id) {
  await ensureCsrfCookie();
  await httpClient.delete(`/program-categories/${id}`);
}

export const listPublicPrograms = (params) => httpClient.get("/public/programs", { params }).then((response) => response.data);
export const listPublicProgramCategories = (locale) => httpClient.get("/public/program-categories", { params: { locale } }).then((response) => response.data.data);
export const getPublicProgram = (slug, locale) => httpClient.get(`/public/programs/${encodeURIComponent(slug)}`, { params: { locale } }).then((response) => response.data.data);

export function mapProgram(program, locale) {
  return {
    id: program.id,
    slug: program.slug,
    image: program.image,
    date: program.published_at,
    content: {
      [locale]: {
        category: program.category,
        title: program.title,
        description: program.description,
        excerpt: program.excerpt,
        location: program.location,
      },
    },
  };
}
