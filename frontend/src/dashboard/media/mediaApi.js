import { ensureCsrfCookie, httpClient } from "../../api/httpClient";

export async function getMedia({ page = 1, perPage = 24, search = "" } = {}) {
  const { data } = await httpClient.get("/media", {
    params: { page, per_page: perPage, search: search || undefined },
  });

  return { items: data.data, meta: data.meta };
}

export async function uploadMedia(file) {
  await ensureCsrfCookie();
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await httpClient.post("/media", formData);
  return data.data;
}

export async function deleteMedia(id) {
  await ensureCsrfCookie();
  await httpClient.delete(`/media/${id}`);
}
