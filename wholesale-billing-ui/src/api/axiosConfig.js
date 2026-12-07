import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1";

const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

export const clearAuthSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
  // Purge any local operational cache keys
  localStorage.removeItem("wb_sourcing_trips");
  localStorage.removeItem("wb_shop_expenses");
  localStorage.removeItem("wb_staff_directory");
  localStorage.removeItem("wb_staff_advances");
  localStorage.removeItem("wb_staff_settlements");
};

export const triggerLogout = (reason) => {
  clearAuthSession();
  if (reason) {
    sessionStorage.setItem("logoutReason", reason);
  }
  if (window.location.pathname !== "/login" && window.location.pathname !== "/") {
    window.location.href = "/login";
  }
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  const isAuthRequest =
    config.url?.includes("/auth/login") || config.url?.includes("/auth/refresh");

  if (token && !isAuthRequest) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // 1. Backend Server is Offline / Unreachable / Network Error
    if (!error.response) {
      console.warn("Backend server is offline or unreachable:", error.message);
      const token = localStorage.getItem("token");
      if (token && window.location.pathname !== "/login" && window.location.pathname !== "/") {
        triggerLogout("Connection to the store server could not be established. Your session was ended securely. Please verify network connectivity.");
      }
      return Promise.reject(error);
    }

    // 2. 401 Unauthorized / Token Expired
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      const refreshToken = localStorage.getItem("refreshToken");
      const isAuthUrl = originalRequest.url?.includes("/auth/");

      if (refreshToken && !isAuthUrl) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return api(originalRequest);
            })
            .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const res = await axios.post(`${baseURL}/auth/refresh`, {
            refreshToken,
          });
          const { accessToken, refreshToken: newRefreshToken } = res.data.data;
          localStorage.setItem("token", accessToken);
          if (newRefreshToken) {
            localStorage.setItem("refreshToken", newRefreshToken);
          }
          api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          processQueue(null, accessToken);
          return api(originalRequest);
        } catch (refreshErr) {
          processQueue(refreshErr, null);
          triggerLogout("Your security session has expired. Please authenticate to resume operations.");
          return Promise.reject(refreshErr);
        } finally {
          isRefreshing = false;
        }
      } else {
        triggerLogout("Your security session has expired. Please authenticate to resume operations.");
      }
      return Promise.reject(error);
    }

    // 3. 502 / 503 Bad Gateway / Service Unavailable
    if (error.response?.status === 502 || error.response?.status === 503) {
      const token = localStorage.getItem("token");
      if (token && window.location.pathname !== "/login" && window.location.pathname !== "/") {
        triggerLogout("The billing system service is temporarily unavailable. Your session was terminated securely to prevent data desynchronization.");
      }
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export default api;
