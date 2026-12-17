
import axios from "axios";

const api = axios.create({
  baseURL: "/",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// API 요청 시 로그인 토큰 자동 전달
api.interceptors.request.use((config) => {
  const accessToken =
    sessionStorage.getItem("accessToken") ||
    localStorage.getItem("accessToken");

  if (
    accessToken &&
    config.url !== "/api/v1/auth/login" &&
    config.url !== "/api/v1/auth/signup" &&
    config.url !== "/api/v1/auth/social/exchange"
  ) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      error.config?.url !== "/api/v1/auth/login" &&
      error.config?.url !== "/api/v1/auth/signup" &&
      error.config?.url !== "/api/v1/auth/social/exchange"
    ) {
      console.warn("인증에 실패했습니다.");

      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("nickname");

      localStorage.removeItem("accessToken");
      localStorage.removeItem("nickname");

      window.dispatchEvent(new Event("auth-expired"));
    }

    return Promise.reject(error);
  }
);

export default api;
