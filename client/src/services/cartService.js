import api from "./api";

export const getCart = () => api.get("/cart").then((res) => res.data.data);
export const addToCart = (productId, quantity) => api.post("/cart/items", { productId, quantity }).then((res) => res.data);
export const updateCartItem = (productId, quantity) => api.put("/cart/items/" + productId, { quantity }).then((res) => res.data.data);
export const removeCartItem = (productId) => api.delete("/cart/items/" + productId).then((res) => res.data.data);
