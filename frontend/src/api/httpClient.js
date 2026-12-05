import axios from "axios";

const configuredApiBaseUrl =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api";
const apiBaseUrl = configuredApiBaseUrl.replace(/\/$/, "");
const backendBaseUrl = apiBaseUrl.endsWith("/api")
  ? apiBaseUrl.slice(0, -4)
  : apiBaseUrl;

export const httpClient = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
  withCredentials: true,
  withXSRFToken: true,
});

const csrfClient = axios.create({
  baseURL: backendBaseUrl,
  headers: {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
  withCredentials: true,
  withXSRFToken: true,
});

let csrfRequest;

export async function ensureCsrfCookie() {
  if (!csrfRequest) {
    csrfRequest = csrfClient
      .get("/sanctum/csrf-cookie")
      .finally(() => {
        csrfRequest = undefined;
      });
  }

  return csrfRequest;
}

export function getApiError(error) {
  if (!axios.isAxiosError(error)) {
    return {
      code: "NETWORK_ERROR",
      errors: {},
      message: "",
      status: undefined,
    };
  }

  return {
    code: error.response?.data?.code ?? "NETWORK_ERROR",
    errors: error.response?.data?.errors ?? {},
    message: error.response?.data?.message ?? "",
    status: error.response?.status,
  };
}
