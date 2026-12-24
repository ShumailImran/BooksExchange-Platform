import axios, { AxiosResponse, AxiosError, InternalAxiosRequestConfig } from "axios";

// Auth bridge to decouple client-only Zustand store from Axios client (enables RSC Server Component usage)
let tokenGetter: (() => string | null) | null = null;
let tokenSetter: ((token: string | null) => void) | null = null;
let authClearer: (() => void) | null = null;

export function configureAuthBridge(handlers: {
  getToken: () => string | null;
  setToken: (token: string | null) => void;
  clearAuth: () => void;
}) {
  tokenGetter = handlers.getToken;
  tokenSetter = handlers.setToken;
  authClearer = handlers.clearAuth;
}

const resolveBaseUrl = () => {
  const publicUrl = process.env.NEXT_PUBLIC_API_URL;
  if (publicUrl) {
    const clean = publicUrl.replace(/\/+$/, "");
    return clean.endsWith("/api") ? clean : `${clean}/api`;
  }

  // Server-side (Server Components / SSR in Vercel or Node runtime)
  if (typeof window === "undefined") {
    const backendUrl = process.env.BACKEND_URL;
    if (backendUrl) {
      const clean = backendUrl.replace(/\/+$/, "").replace(/\/api$/, "");
      return `${clean}/api`;
    }
    return "http://localhost:4000/api";
  }

  // Client-side browser (relative URL routing through Next.js proxy rewrites)
  return "/api";
};

const API_BASE_URL = resolveBaseUrl();

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
  timeout: 25000,
});

// ── Request Interceptor: attach in-memory Bearer token ────────────────────────
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Read access token strictly from registered auth bridge in-memory
    const token = tokenGetter ? tokenGetter() : null;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor: silent refresh with request deduplication ────────────
let refreshPromise: Promise<string> | null = null;

export async function getSharedRefreshPromise(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const { data } = await apiClient.post<{ token: string }>("/auth/refresh");
        const newToken = data.token;
        if (tokenSetter) tokenSetter(newToken);
        return newToken;
      } catch (err) {
        if (authClearer) authClearer();
        throw err;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError<{ message?: string }>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // If 401 and we haven't retried yet, attempt silent refresh
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/refresh") &&
      !originalRequest.url?.includes("/auth/login")
    ) {
      originalRequest._retry = true;

      try {
        const newToken = await getSharedRefreshPromise();

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
        }
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed / revoked / expired — clear state and redirect to login
        if (authClearer) authClearer();
        if (
          typeof window !== "undefined" &&
          !window.location.pathname.startsWith("/login") &&
          !window.location.pathname.startsWith("/register") &&
          !window.location.pathname.startsWith("/verify-email")
        ) {
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      }
    }

    // Non-401 errors: extract error message
    let message = error.response?.data?.message;
    if (!message) {
      if (error.code === "ECONNABORTED" || error.message?.toLowerCase().includes("timeout")) {
        message = "The server took too long to respond. Please check your internet connection and try again.";
      } else {
        message = error.message || "An unexpected error occurred.";
      }
    }
    const enhancedError: any = new Error(message);
    enhancedError.response = error.response;
    return Promise.reject(enhancedError);
  }
);
