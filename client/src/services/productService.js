import api from "./api";

export const getProducts = (params) => api.get("/products", { params }).then((res) => res.data.data);
export const getProduct = (id) => api.get("/products/" + id).then((res) => res.data.data);
export const getBrands = () => api.get("/products/brands").then((res) => res.data.data);
export const createProduct = (data) => api.post("/products", data).then((res) => res.data.data);
export const updateProduct = (id, data) => api.put("/products/" + id, data).then((res) => res.data.data);
export const updateProductStatus = (id, isActive) => api.patch("/products/" + id + "/status", { isActive }).then((res) => res.data.data);
export const updateStock = (id, data) => api.patch("/products/" + id + "/stock", data).then((res) => res.data.data);
