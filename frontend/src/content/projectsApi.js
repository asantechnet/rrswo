import { ensureCsrfCookie, httpClient } from '../api/httpClient';
export const listProjects = (params, signal) => httpClient.get('/projects', { params, signal }).then(r => r.data);
export const listPublicProjects = (params, signal) => httpClient.get('/public/projects', { params, signal }).then(r => r.data);
export const getProject = (id, signal) => httpClient.get(`/projects/${id}`, { signal }).then(r => r.data.data);
export async function saveProject(id, values) { await ensureCsrfCookie(); return (id ? await httpClient.put(`/projects/${id}`, values) : await httpClient.post('/projects', values)).data.data; }
export async function deleteProject(id) { await ensureCsrfCookie(); await httpClient.delete(`/projects/${id}`); }
