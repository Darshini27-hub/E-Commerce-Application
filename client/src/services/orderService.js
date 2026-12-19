import api from "./api";

export const placeOrder = (data) => api.post("/orders", data).then((res) => res.data.data);
export const getMyOrders = (params) => api.get("/orders/my", { params }).then((res) => res.data.data);
export const getOrder = (id) => api.get("/orders/" + id).then((res) => res.data.data);
export const cancelOrder = (id, reason) => api.patch("/orders/" + id + "/cancel", { reason }).then((res) => res.data.data);
export const getAllOrders = (params) => api.get("/orders", { params }).then((res) => res.data.data);
export const updateOrderStatus = (id, data) => api.patch("/orders/" + id + "/status", data).then((res) => res.data.data);
export const markOrderPaid = (id) => api.patch("/orders/" + id + "/pay").then((res) => res.data.data);
