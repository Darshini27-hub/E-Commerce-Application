import api from "./api";

export const getUsers = (params) => api.get("/users", { params }).then((res) => res.data.data);
export const getUser = (id) => api.get("/users/" + id).then((res) => res.data.data);
export const updateUserStatus = (id, isBlocked) => api.patch("/users/" + id + "/status", { isBlocked }).then((res) => res.data.data);
