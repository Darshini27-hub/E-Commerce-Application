import api from "./api";

export const getCategories = () => api.get("/categories").then((res) => res.data.data);
export const createCategory = (data) => api.post("/categories", data).then((res) => res.data.data);
export const updateCategory = (id, data) => api.put("/categories/" + id, data).then((res) => res.data.data);
export const updateCategoryStatus = (id, isActive) => api.patch("/categories/" + id + "/status", { isActive }).then((res) => res.data.data);
