import axios from "axios";
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = "Bearer " + token;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = (error.config && error.config.url) || "";
    const status = error.response && error.response.status;
    const code = error.response && error.response.data && error.response.data.code;
    const isAuthUrl =
      url.includes("/auth/login") ||
      url.includes("/auth/register") ||
      url.includes("/auth/forgot-password") ||
      url.includes("/auth/reset-password");

    if (!isAuthUrl && (status === 401 || code === "ACCOUNT_BLOCKED")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.setItem("logoutMessage", error.response.data.message);
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
