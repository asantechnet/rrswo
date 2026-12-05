import { ensureCsrfCookie, getApiError, httpClient } from "../api/httpClient";

function requestOptions(locale) {
  return { headers: { "X-RRSWO-Locale": locale } };
}

export async function signIn({ email, locale, password, remember }) {
  await ensureCsrfCookie();
  const { data } = await httpClient.post(
    "/auth/login",
    { email, locale, password, remember },
    requestOptions(locale),
  );

  return data.user;
}

export async function requestPasswordReset({ email, locale }) {
  await ensureCsrfCookie();
  const { data } = await httpClient.post(
    "/auth/forgot-password",
    { email, locale },
    requestOptions(locale),
  );

  return data;
}

export async function resetPassword({
  email,
  locale,
  password,
  passwordConfirmation,
  token,
}) {
  await ensureCsrfCookie();
  const { data } = await httpClient.post(
    "/auth/reset-password",
    {
      email,
      locale,
      password,
      password_confirmation: passwordConfirmation,
      token,
    },
    requestOptions(locale),
  );

  return data;
}

export async function getCurrentAdministrator() {
  const { data } = await httpClient.get("/auth/me");
  return data.user;
}

export async function signOut() {
  await ensureCsrfCookie();
  await httpClient.post("/auth/logout");
}

export async function updateAdministratorProfile({ name, photo, photoMediaId, removePhoto }) {
  await ensureCsrfCookie();
  const formData = new FormData();

  formData.append("name", name);
  formData.append("remove_photo", removePhoto ? "1" : "0");
  if (photo) formData.append("photo", photo);
  if (photoMediaId) formData.append("photo_media_id", String(photoMediaId));

  const { data } = await httpClient.post("/profile", formData);
  return data;
}

export async function changeAdministratorEmail({ currentPassword, email, locale }) {
  await ensureCsrfCookie();
  const { data } = await httpClient.post(
    "/profile/email-change",
    {
      current_password: currentPassword,
      email,
      locale,
    },
    requestOptions(locale),
  );

  return data;
}

export async function changeAdministratorPassword({
  currentPassword,
  password,
  passwordConfirmation,
}) {
  await ensureCsrfCookie();
  const { data } = await httpClient.put("/profile/password", {
    current_password: currentPassword,
    password,
    password_confirmation: passwordConfirmation,
  });

  return data;
}

export { getApiError };
