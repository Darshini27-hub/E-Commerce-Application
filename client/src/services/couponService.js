import api from "./api";

export const getAvailableCoupons = () => api.get("/coupons/available").then((res) => res.data.data);
export const validateCoupon = (code) => api.post("/coupons/validate", { code }).then((res) => res.data.data);
export const getCoupons = () => api.get("/coupons").then((res) => res.data.data);
export const createCoupon = (data) => api.post("/coupons", data).then((res) => res.data.data);
export const updateCoupon = (id, data) => api.put("/coupons/" + id, data).then((res) => res.data.data);
export const updateCouponStatus = (id, isActive) => api.patch("/coupons/" + id + "/status", { isActive }).then((res) => res.data.data);
