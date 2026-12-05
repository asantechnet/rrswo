import { ensureCsrfCookie, httpClient } from "../api/httpClient";

export const getHomeHero = () => httpClient.get("/home-hero").then((response) => response.data.data);
export const getHomeHeroForEdit = () => httpClient.get("/home-hero/edit").then((response) => response.data.data);
export async function saveHomeHero(values) {
  await ensureCsrfCookie();
  return httpClient.put("/home-hero", values).then((response) => response.data.data);
}
