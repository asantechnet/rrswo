import { ensureCsrfCookie, httpClient } from "../../api/httpClient";

export const listPosts = (params) => httpClient.get("/blog-posts", { params }).then((r) => r.data);
export const getPost = (id) => httpClient.get(`/blog-posts/${id}`).then((r) => r.data.data);
export const listCategories = () => httpClient.get("/blog-categories").then((r) => r.data);
export async function savePost(id, values) {
  await ensureCsrfCookie();
  const response = id ? await httpClient.put(`/blog-posts/${id}`, values) : await httpClient.post("/blog-posts", values);
  return response.data.data;
}
export async function deletePost(id) { await ensureCsrfCookie(); await httpClient.delete(`/blog-posts/${id}`); }
export async function saveCategory(id, values) {
  await ensureCsrfCookie();
  const response = id ? await httpClient.put(`/blog-categories/${id}`, values) : await httpClient.post("/blog-categories", values);
  return response.data;
}

export async function deleteCategory(id) { await ensureCsrfCookie(); await httpClient.delete(`/blog-categories/${id}`); }
