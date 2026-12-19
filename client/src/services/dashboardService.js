import api from "./api";

export const getDashboard = () => api.get("/dashboard/stats").then((res) => res.data.data);
