
import axios, { type InternalAxiosRequestConfig } from "axios";

const api = axios.create({
  baseURL: "/",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// 토큰 재발급 전용 Axios
const refreshApi = axios.create({
  baseURL: "/",
  withCredentials: true,
});

let refreshPromise: Promise<string> | null = null;

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const getAccessToken = () =>
  sessionStorage.getItem("accessToken") ||
  localStorage.getItem("accessToken");

// 인증 정보 초기화
const clearAuth = () => {
  sessionStorage.removeItem("accessToken");
  sessionStorage.removeItem("nickname");
  sessionStorage.removeItem("profileRequired");

  localStorage.removeItem("accessToken");
  localStorage.removeItem("nickname");

  window.dispatchEvent(new Event("auth-expired"));
};

// Access Token 재발급
const refreshAccessToken = async (): Promise<string> => {
  const storage = localStorage.getItem("accessToken")
    ? localStorage
    : sessionStorage;

  const response = await refreshApi.post(
    "/api/v1/auth/refresh"
  );

  const accessToken = response.data?.data?.accessToken;

  if (!response.data?.success || !accessToken) {
    throw new Error("토큰 재발급 실패");
  }

  storage.setItem("accessToken", accessToken);

  return accessToken;
};

// API 요청 시 로그인 토큰 자동 전달
api.interceptors.request.use((config) => {
  const accessToken = getAccessToken();

  const excludedPaths = [
    "/api/v1/auth/login",
    "/api/v1/auth/signup",
    "/api/v1/auth/social/exchange",
    "/api/v1/auth/refresh",
  ];

  if (
    accessToken &&
    !excludedPaths.includes(config.url ?? "")
  ) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

// Access Token 만료 시 자동 재발급
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest =
      error.config as RetryConfig | undefined;

    const excludedPaths = [
      "/api/v1/auth/login",
      "/api/v1/auth/signup",
      "/api/v1/auth/social/exchange",
      "/api/v1/auth/refresh",
      "/api/v1/auth/logout",
    ];

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      excludedPaths.includes(originalRequest.url ?? "")
    ) {
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      clearAuth();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    let accessToken: string;

    try {
      const currentToken = getAccessToken();

      if (
        currentToken &&
        originalRequest.headers.Authorization !==
          `Bearer ${currentToken}`
      ) {
        accessToken = currentToken;
      } else {
        if (!refreshPromise) {
          refreshPromise = refreshAccessToken()
            .finally(() => {
              refreshPromise = null;
            });
        }

        accessToken = await refreshPromise;
      }
    } catch (refreshError) {
      clearAuth();
      return Promise.reject(refreshError);
    }

    originalRequest.headers.Authorization =
      `Bearer ${accessToken}`;

    return api(originalRequest);
  }
);

export default api;
