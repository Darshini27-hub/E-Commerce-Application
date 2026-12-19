import api from "./api";

export const getReviews = (params) =>api.get("/products/" + params.id + "/reviews", { params: { page: params.page, limit: 5 } }).then((res) => res.data.data);
export const canReview = (productId) => api.get("/products/" + productId + "/can-review").then((res) => res.data.data);
export const addReview = (productId, data) => api.post("/products/" + productId + "/reviews", data).then((res) => res.data.data);
export const updateReview = (id, data) => api.put("/reviews/" + id, data).then((res) => res.data.data);
export const deleteReview = (id) => api.delete("/reviews/" + id).then((res) => res.data.data);
